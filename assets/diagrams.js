document.querySelectorAll("[data-switch]").forEach((group) => {
  const controls = Array.from(group.querySelectorAll("[data-show]"));
  const panes = Array.from(group.querySelectorAll("[data-pane]"));

  function choose(control) {
    const selectedId = control.dataset.show;
    for (const button of controls) button.setAttribute("aria-pressed", String(button === control));
    for (const pane of panes) {
      const selected = pane.id === selectedId;
      pane.classList.toggle("pane-enter", selected);
      pane.hidden = !selected;
    }
    if (control.dataset.pin) {
      const [x, y] = control.dataset.pin.split(",");
      group.querySelector(".photo-annotated").style.setProperty("--spot-x", `${x}%`);
      group.querySelector(".photo-annotated").style.setProperty("--spot-y", `${y}%`);
    }
    if (control.dataset.contact) {
      document.querySelector("#action-form select[name=contact]").value = control.dataset.contact;
    }
  }

  controls.forEach((control, index) => {
    control.addEventListener("click", () => choose(control));
    control.addEventListener("keydown", (event) => {
      if (!["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown", "Home", "End"].includes(event.key)) return;
      event.preventDefault();
      let next = index;
      if (event.key === "Home") next = 0;
      else if (event.key === "End") next = controls.length - 1;
      else next = (index + controls.length + (["ArrowRight", "ArrowDown"].includes(event.key) ? 1 : -1)) % controls.length;
      controls[next].focus();
      choose(controls[next]);
    });
  });

  const contact = document.querySelector("#action-form select[name=contact]");
  if (contact && controls.some((control) => control.dataset.contact)) {
    contact.addEventListener("change", () => choose(controls.find((control) => control.dataset.contact === contact.value)));
  }
});

document.querySelectorAll("[data-wipe]").forEach((comparison) => {
  const view = comparison.querySelector(".wipe-device");
  const range = comparison.querySelector("input[type=range]");
  const render = () => {
    const value = Number(range.value);
    view.style.setProperty("--split", `${100 - value}%`);
    range.setAttribute("aria-valuetext", `完成版 ${value}%`);
  };
  const fromPointer = (event) => {
    const origin = view.getBoundingClientRect();
    const position = Math.min(1, Math.max(0, (event.clientX - origin.left) / origin.width));
    range.value = Math.round((1 - position) * 100);
    render();
  };
  view.addEventListener("pointerdown", (event) => {
    view.setPointerCapture(event.pointerId);
    fromPointer(event);
  });
  view.addEventListener("pointermove", (event) => {
    if (view.hasPointerCapture(event.pointerId)) fromPointer(event);
  });
  range.addEventListener("input", render);
  render();
});

const workForm = document.getElementById("action-form");
if (workForm) {
  const examples = {
    web: {
      customer: "自社ECに新商品を載せる小さなブランド",
      need: "商品写真はあるが、スマホで商品の特徴が伝わりにくい",
      deliverable: "商品写真1点から商品紹介ページ1枚",
    },
    sns: {
      customer: "SNSで新商品を知らせたい小さなブランド",
      need: "商品写真はあるが、告知用の画像に組む時間が足りない",
      deliverable: "商品写真1点からSNSの新商品告知画像1枚",
    },
  };
  document.querySelectorAll("[data-work-example]").forEach((link) => {
    link.addEventListener("click", () => {
      for (const [name, value] of Object.entries(examples[link.dataset.workExample])) workForm.elements.namedItem(name).value = value;
      workForm.querySelector("[role=status]").textContent = "選んだ見本を入力しました。自分の条件に合わせて調整できます。";
      workForm.elements.namedItem("customer").focus({preventScroll: true});
    });
  });
}

const consoleAER = document.querySelector("[data-aer]");
if (consoleAER) {
  const range = consoleAER.querySelector("input[type=range]");
  const play = consoleAER.querySelector("[data-play]");
  const progress = consoleAER.querySelector("[data-progress]");
  const caption = consoleAER.querySelector("[data-caption]");
  const material = consoleAER.querySelector(".aer-material-stage");
  const step = consoleAER.querySelector("[data-aer-step]");
  const choices = Array.from(consoleAER.querySelectorAll("[data-reveal]"));
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
  let moment = "late";
  let animation = 0;

  function render() {
    const position = Number(range.value);
    const fraction = Math.min(1, position / 80);
    const pace = (fraction ** 1.26) * .75;
    const start = moment === "early" ? .10 : .52;
    const title = Math.max(0, Math.min(1, (fraction - start) * 5));
    const ending = Math.max(0, Math.min(1, (position - 80) / 13));
    const style = consoleAER.style;
    style.setProperty("--seek", `${position}%`);
    style.setProperty("--caption-start", `${start * 80}%`);
    style.setProperty("--aer-turn", `${-12 + pace * 44}deg`);
    style.setProperty("--aer-tilt", `${-7 + pace * 16}deg`);
    style.setProperty("--aer-scale", `${.92 + pace * .24}`);
    style.setProperty("--aer-caption", title);
    style.setProperty("--subtitle-y", `${(1 - title) * 12}px`);
    material.style.setProperty("--material-alpha", ending);
    material.setAttribute("aria-hidden", String(ending < .65));
    caption.setAttribute("aria-hidden", String(title < .65 || ending > .65));
    step.textContent = ending >= .5 ? "素材へ進む" : title >= .6 ? "見出しが出る" : position >= 25 ? "角度が変わる" : "形を見せる";
    progress.value = `${position}%`;
    range.setAttribute("aria-valuetext", `${position}%、${step.textContent}`);
  }

  function stop() {
    if (animation) cancelAnimationFrame(animation);
    animation = 0;
    play.setAttribute("aria-pressed", "false");
    play.textContent = reduced.matches ? "次の場面を見る" : "動きを再生";
  }

  range.addEventListener("input", () => {
    stop();
    render();
  });
  for (const choice of choices) {
    choice.addEventListener("click", () => {
      moment = choice.dataset.reveal;
      for (const button of choices) button.setAttribute("aria-pressed", String(button === choice));
      render();
    });
  }
  document.querySelector("[data-caption-review]").addEventListener("click", () => {
    range.value = "31";
    range.dispatchEvent(new Event("input"));
    choices.find((button) => button.dataset.reveal === "late").click();
  });
  play.addEventListener("click", () => {
    if (animation) {
      stop();
      return;
    }
    const current = Number(range.value);
    if (reduced.matches) {
      range.value = current < 44 ? 52 : current < 85 ? 96 : 0;
      render();
      return;
    }
    const begin = current >= 100 ? 0 : current;
    const startedAt = performance.now();
    play.setAttribute("aria-pressed", "true");
    play.textContent = "一時停止";
    function next(now) {
      range.value = Math.min(100, Math.round(begin + (now - startedAt) / 39));
      render();
      if (Number(range.value) < 100) animation = requestAnimationFrame(next);
      else stop();
    }
    animation = requestAnimationFrame(next);
  });
  reduced.addEventListener("change", stop);
  stop();
  render();
}
