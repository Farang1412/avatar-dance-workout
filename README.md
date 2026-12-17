# Motion Studio — AI Avatar Dance Workout

Work 7 | A web-based AI motion-capture project.

Motion Studio connects two browser windows. The Camera window uses MediaPipe Pose Landmarker to estimate 33 body landmarks from a webcam or a local video clip. The Avatar window converts the pose into positions and orientations of an original human-like 3D cartoon avatar. The browser's BroadcastChannel API communicates pose data and the workout timer between the windows.

## Features
- Camera and local video clip input
- Real-time AI body-pose detection and optional skeleton overlay
- 3D avatar with articulated head, arms, torso and legs
- Mirror option, workout timer and fullscreen output
- Sample motion mode for checking the connection without a camera
- Fully local processing, bundled runtime and model, no paid API or external account required

## Quick start
1. Extract the project folder. Install Python 3 if it is not already available.
2. On Windows, double-click `START_WINDOWS.bat`. On macOS or Linux, open a terminal in this folder and run `python3 start.py`.
3. The local Camera website opens automatically. If it does not open, copy the localhost URL from the terminal into Chrome or Edge.
4. Click **Open avatar window** and separate the two browser windows so both remain visible.
5. Click **Start camera**, allow camera access, and step back so your whole body is visible. Or use **Choose video** with a local MP4/WebM clip.
6. Click **Start** on the workout timer. Use **Pause**, **Reset** or **Stop** as needed.

Read [INSTALL.md](INSTALL.md) for GitHub Pages instructions and troubleshooting.

## Visual user guide
[View the Motion Studio infographic (PDF)](docs/Motion_Studio_Infographic.pdf)

![Motion Studio quick-start infographic](docs/Motion_Studio_Infographic.png)

## Architecture
Camera / video → MediaPipe Pose Landmarker → 33 landmarks and pose confidence → BroadcastChannel → Three.js avatar renderer.

The system uses a lightweight pose model and visualizes the estimated body posture. Improved facial expression, individual fingers, motion through complete turns, and precision foot-ground contact are outside the scope of this prototype. Performance depends on hardware, lighting and visibility of the whole body. It is designed for one person at a time. Sample motion is explicitly synthetic, not an AI inference result.

## Project files
- `index.html` — user interface for both views
- `styles.css` — responsive styling
- `app.js` — camera, AI inference, video, inter-window communication, timer
- `avatar.js` — 3D avatar and landmark retargeting
- `start.py`, `START_WINDOWS.bat` — local launchers
- `vendor/`, `models/` — bundled third-party runtime and pose model
- `INSTALL.md` — installation, usage and testing steps
- `THIRD_PARTY.md` — dependency attribution

## References
- MediaPipe Pose Landmarker: https://ai.google.dev/edge/mediapipe/solutions/vision/pose_landmarker/web_js
- Three.js: https://threejs.org/
- BroadcastChannel API: https://developer.mozilla.org/en-US/docs/Web/API/Broadcast_Channel_API
