import cv2
import pickle
import numpy as np
import os
import requests
from .voting_records import initialize_voting_records, has_voted, mark_as_voted

# URL of the Node.js slot booking backend
SLOT_BACKEND_URL = os.environ.get('SLOT_BACKEND_URL', 'http://localhost:3000')

class FaceVerification:
    def __init__(self):
        initialize_voting_records()
        self.data_dir = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'data')
        # Load the stored face data
        faces_path = os.path.join(self.data_dir, 'faces_data.pkl')
        names_path = os.path.join(self.data_dir, 'names.pkl')
        
        with open(faces_path, 'rb') as f:
            self.faces = pickle.load(f)
        with open(names_path, 'rb') as f:
            self.voter_ids = pickle.load(f)
            self.voter_ids = np.array(self.voter_ids)

    def verify_voter(self, voter_id):
        """
        Verify a voter's identity using live OpenCV face recognition window.
        """
        try:
            voter_id = int(voter_id)
            
            # Check if voter has already voted
            if has_voted(voter_id):
                return {"success": False, "message": "You have already casted your vote!"}
                
            # Check if voter ID exists
            if voter_id not in self.voter_ids:
                return {"success": False, "message": "Voter ID not found! Please register first."}
            
            # Get stored faces for this voter
            voter_indices = np.where(self.voter_ids == voter_id)[0]
            voter_faces = self.faces[voter_indices]
            
            facedetect = cv2.CascadeClassifier(cv2.data.haarcascades + 'haarcascade_frontalface_default.xml')
            eyedetect = cv2.CascadeClassifier(cv2.data.haarcascades + 'haarcascade_eye.xml')
            
            # --- Use OpenCV live camera ---
            video = cv2.VideoCapture(0)
            
            if not video.isOpened():
                return {"success": False, "message": "Could not open live camera."}
                
            match_count = 0
            frame_count = 0
            blink_detected = False
            eyes_detected_previously = False
            
            while frame_count < 300: # Give them ~10 seconds
                ret, frame = video.read()
                if not ret:
                    break
                    
                gray = cv2.cvtColor(frame, cv2.COLOR_BGR2GRAY)
                faces = facedetect.detectMultiScale(gray, 1.3, 5)
                
                # Instruction Text
                if not blink_detected:
                    cv2.putText(frame, "Liveness Check: PLEASE BLINK", (20, 40), 
                                cv2.FONT_HERSHEY_SIMPLEX, 0.8, (0, 0, 255), 2)
                else:
                    cv2.putText(frame, "Blink Detected!", (20, 40), 
                                cv2.FONT_HERSHEY_SIMPLEX, 0.8, (0, 255, 0), 2)
                
                for (x, y, w, h) in faces:
                    roi_gray = gray[y:y+h, x:x+w]
                    
                    # Liveness Detection (Blink)
                    eyes = eyedetect.detectMultiScale(roi_gray, 1.1, 4)
                    
                    if len(eyes) > 0:
                        eyes_detected_previously = True
                    else:
                        # If we previously saw eyes and now we don't, it's a blink!
                        if eyes_detected_previously:
                            blink_detected = True
                    
                    # Face Matching logic
                    crop_img = frame[y:y+h, x:x+w]
                    resized_img = cv2.resize(crop_img, (50, 50))
                    resized_img = resized_img.reshape(1, -1)
                    
                    for stored_face in voter_faces:
                        similarity = np.mean(np.abs(resized_img - stored_face.reshape(1, -1)) < 50)
                        if similarity > 0.6:
                            match_count += 1
                            
                    # Draw rectangles
                    cv2.rectangle(frame, (x,y), (x+w, y+h), (50,50,255), 2)
                    for (ex, ey, ew, eh) in eyes:
                        cv2.rectangle(frame, (x+ex, y+ey), (x+ex+ew, y+ey+eh), (0, 255, 0), 1)

                cv2.imshow('Verification - Look at the camera', frame)
                frame_count += 1
                
                if cv2.waitKey(1) == ord('q'):
                    break
                    
                # If we have enough matches AND a blink was detected, we successfully verified them!
                if match_count > 15 and blink_detected:
                    cv2.putText(frame, "SUCCESS! VERIFIED.", (20, 80), 
                                cv2.FONT_HERSHEY_SIMPLEX, 0.8, (0, 255, 0), 2)
                    cv2.imshow('Verification - Look at the camera', frame)
                    cv2.waitKey(1500) # Show success message for 1.5 seconds
                    break
            
            video.release()
            cv2.destroyAllWindows()
            
            if match_count > 15 and blink_detected:
                mark_as_voted(voter_id)
                # Notify the Node.js backend that this voter passed face verification
                try:
                    requests.post(
                        f'{SLOT_BACKEND_URL}/slots/face-verified',
                        json={'voterId': str(voter_id)},
                        timeout=5
                    )
                except Exception as notify_err:
                    print(f'Warning: Could not notify slot backend of face verification: {notify_err}')
                return {"success": True, "message": "Identity & Liveness verified successfully! You can now cast your vote."}
            elif match_count > 15 and not blink_detected:
                return {"success": False, "message": "Face matched, but liveness failed (no blink detected)."}
            else:
                return {"success": False, "message": "Face verification failed. Please try again."}
        except ValueError:
            return {"success": False, "message": "Invalid voter ID format"}
        except Exception as e:
            return {"success": False, "message": str(e)}