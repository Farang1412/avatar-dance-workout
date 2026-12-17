# Testing

Development smoke tests used Chromium 131 in a headless environment with software WebGL rendering.

| Test | Observed result |
| --- | --- |
| Camera and Avatar pages load | Pass |
| Sample motion reaches the separate Avatar page | Pass |
| Timer value appears on the Avatar page | Pass |
| Stop returns the Avatar page to waiting | Pass |
| Local WebM clip containing a human pose | Pass; pose detected, 99% landmark visibility displayed, LIVE TRACKING received |
| Camera initialization | Pass using Chromium's simulated camera |

The inference test clip was constructed temporarily from the MediaPipe example pose image (https://storage.googleapis.com/mediapipe-assets/pose.jpg) and is not included. The simulated camera only tests camera initialization; actual webcam motion and frame rate must be checked on the target computer.

Software WebGL in the test environment is slow; the observed rate is not representative of a hardware-accelerated student device.
