# Installation guide

## Requirements

- Windows, macOS or Linux with recent Google Chrome or Microsoft Edge and WebGL support
- Python 3 (only for running the local server)
- Webcam for the real-time camera mode
- Local video file for the recorded-video mode

The required AI runtime and model are already bundled. No npm install, API key, or internet connection is required after extraction.

## Local installation

1. Extract the ZIP into a folder.
2. Install Python 3 from https://www.python.org/downloads/ if necessary. On Windows, enable the Add Python to PATH option.
3. Windows: double-click `START_WINDOWS.bat`. Alternatively, open a command prompt in the folder:

   ```bat
   py -3 start.py
   ```

   macOS or Linux:

   ```bash
   python3 start.py
   ```

4. Copy the address printed in the terminal if the browser does not open automatically. Keep the terminal running.
5. Do not open index.html directly from the file explorer. An HTTP server is required for the local model and camera.

## Real-time demonstration

1. Open the Camera view.
2. Click Open avatar window. Drag that tab into a separate browser window and put the two windows side by side. Keep both windows in the same browser profile and on the same website.
3. Start camera and allow permission. Wait until the AI model loads.
4. Step back until your head, hands and feet are visible. Raise arms, bend knees and move side to side.
5. The green skeleton indicates detected landmarks. The avatar follows the posture when LIVE TRACKING appears.
6. Test the workout timer. Its value is synchronized to the Avatar view.
7. Test Choose video with a local dance video. The clip loops automatically. If playback fails, convert it to an ordinary browser-compatible MP4 or WebM.
8. Stop the input when finished.

Try sample motion first if you want to check that communication and rendering work without a camera. The sample is synthetic.

## GitHub Pages (online website + assignment repository)

1. Sign in to https://github.com/ and create a new repository called `avatar-dance-workout`.
2. Upload the contents **inside** the extracted project folder (keep `vendor` and `models` directory structure). Commit the files to the main branch. All files are below GitHub's ordinary 25 MB browser-upload limit.
3. Open the repository's Settings → Pages. Select Deploy from a branch, `main`, `/ (root)`, and Save.
4. When deployment finishes, open the HTTPS Pages URL shown by GitHub. Repeat the demonstration steps above.
5. Submit your actual repository URL alongside the report. Your Pages URL can be included as a working demo link.

If using GitHub Desktop, add the extracted folder as a local repository, commit its files, and publish it to your own GitHub account.

## Troubleshooting
- No camera: allow browser camera access in site settings and close other applications using it. Use HTTPS or localhost.
- Waiting avatar: open both views from the same host and browser profile. Do not use one localhost tab and one GitHub Pages tab. Try sample motion, then start the camera.
- Black avatar: enable hardware acceleration or WebGL and restart the browser.
- Poor motion: use a well-lit area and keep the entire body visible. Avoid another person in the frame.
- Low frame rate: close unnecessary tabs and use a lower-resolution input clip. Keep the camera tab visible in a separate window to avoid browser background throttling.
- Model error: make sure the vendor and models folders were preserved and use the included launcher.
