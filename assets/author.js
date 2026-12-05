document.querySelectorAll(".author-media").forEach((frame) => {
  const player = frame.querySelector("video");
  const launch = frame.querySelector("button");

  player.controls = false;
  launch.hidden = false;
  launch.addEventListener("click", () => {
    player.controls = true;
    launch.hidden = true;
    player.focus({ preventScroll: true });
    player.play().catch(() => {
      // Leave the browser's controls available when playback needs another click.
    });
  });
});
