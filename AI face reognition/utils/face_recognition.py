import cv2
import pickle
import numpy as np
import os

class VoterRegistration:
    def __init__(self):
        # Use absolute path relative to the project root
        self.data_dir = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'data')
        if not os.path.exists(self.data_dir):
            os.makedirs(self.data_dir)

    def start_registration(self, voter_id):
        """
        Register a voter's face using live OpenCV camera.
        """
        try:
            voter_id = int(voter_id)
            facedetect = cv2.CascadeClassifier(cv2.data.haarcascades + 'haarcascade_frontalface_default.xml')
            framesTotal = 51

            # --- Use OpenCV live camera ---
            faces_data = []
            i = 0
            captureAfterFrame = 2

            video = cv2.VideoCapture(0)
            
            if not video.isOpened():
                return {"success": False, "message": "Could not open live camera."}

            while True:
                ret, frame = video.read()
                if not ret:
                    break
                gray = cv2.cvtColor(frame, cv2.COLOR_BGR2GRAY)
                faces = facedetect.detectMultiScale(gray, 1.3, 5)

                for (x, y, w, h) in faces:
                    crop_img = frame[y:y+h, x:x+w]
                    resized_img = cv2.resize(crop_img, (50, 50))
                    if len(faces_data) <= framesTotal and i % captureAfterFrame == 0:
                        faces_data.append(resized_img)
                    i = i + 1
                    cv2.putText(frame, str(len(faces_data)), (50,50), cv2.FONT_HERSHEY_COMPLEX, 1, (50,50,255), 1)
                    cv2.rectangle(frame, (x,y), (x+w, y+h), (50,50,255), 1)

                cv2.imshow('Registration - Look at the camera', frame)
                if cv2.waitKey(1) == ord('q') or len(faces_data) >= framesTotal:
                    break

            video.release()
            cv2.destroyAllWindows()

            if len(faces_data) < framesTotal:
                return {"success": False, "message": "Could not capture enough face frames."}

            faces_data = np.array(faces_data[:framesTotal])
            faces_data = faces_data.reshape((framesTotal, -1))

            # Save a photo of the voter for display in the browser
            photos_dir = os.path.join(self.data_dir, 'photos')
            if not os.path.exists(photos_dir):
                os.makedirs(photos_dir)
            mid_frame = faces_data[framesTotal // 2]  # pick the middle captured frame
            photo_bgr = mid_frame.reshape(50, 50, 3)
            photo_path = os.path.join(photos_dir, f"{voter_id}.jpg")
            cv2.imwrite(photo_path, photo_bgr)

            # Save voter ID
            names_path = os.path.join(self.data_dir, 'names.pkl')
            if not os.path.exists(names_path):
                names = [voter_id] * framesTotal
                with open(names_path, 'wb') as f:
                    pickle.dump(names, f)
            else:
                with open(names_path, 'rb') as f:
                    names = pickle.load(f)
                names.extend([voter_id] * framesTotal)
                with open(names_path, 'wb') as f:
                    pickle.dump(names, f)

            # Save face data
            faces_path = os.path.join(self.data_dir, 'faces_data.pkl')
            if not os.path.exists(faces_path):
                with open(faces_path, 'wb') as f:
                    pickle.dump(faces_data, f)
            else:
                with open(faces_path, 'rb') as f:
                    existing_faces = pickle.load(f)
                existing_faces = np.append(existing_faces, faces_data, axis=0)
                with open(faces_path, 'wb') as f:
                    pickle.dump(existing_faces, f)

            return {"success": True, "message": "Registration completed successfully", "photoUrl": f"/photo/{voter_id}"}
        except ValueError:
            return {"success": False, "message": "Please enter a valid Voter ID (numbers only)"}
        except Exception as e:
            return {"success": False, "message": f"An error occurred: {str(e)}"}