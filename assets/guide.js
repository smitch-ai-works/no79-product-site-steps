async function copyValue(value) {
  try {
    await navigator.clipboard.writeText(value);
    return true;
  } catch {
    const temporary = document.createElement("textarea");
    temporary.value = value;
    temporary.setAttribute("readonly", "");
    temporary.style.cssText = "position:fixed;top:0;left:-1000px";
    document.body.append(temporary);
    temporary.select();
    const copied = document.execCommand("copy");
    temporary.remove();
    return copied;
  }
}

document.querySelectorAll("[data-copy]").forEach((button) => {
  button.addEventListener("click", async () => {
    const target = document.getElementById(button.dataset.copy);
    const value = target.value ?? target.textContent.trim();
    if (!value) return;
    const status = button.closest(".prompt, .output").querySelector("[role=status]");
    status.textContent = await copyValue(value) ? "コピーしました" : "本文を選択してコピーしてください";
    button.focus();
  });
});

const form = document.getElementById("action-form");
if (form) {
  const output = document.getElementById("my-prompt");
  const preview = document.getElementById("prompt-output");
  const example = {customer:"自社ECで新商品を出す小さなブランド", need:"商品写真はあるがスマホで特徴まで伝わりにくい", deliverable:"商品写真1点から商品紹介ページ1枚", availability:"週3時間"};

  document.getElementById("fill-example").addEventListener("click", () => {
    for (const [name, value] of Object.entries(example)) form.elements.namedItem(name).value = value;
    form.elements.namedItem("customer").focus();
  });

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const entries = new FormData(form);
    const get = (key) => entries.get(key).trim();
    if (["customer", "need", "deliverable"].some((key) => !get(key))) {
      form.querySelector("[role=status]").textContent = "空欄に、いま考えていることを書いてください。仮の内容で進められます。";
      return;
    }
    form.querySelector("[role=status]").textContent = "";
    const contact = entries.get("contact") === "known" ? "知っている相手を一人思い浮かべられます" : "これから公開の募集で相手を探します";
    output.value = `AI副業の候補を一つ試します。まだ仮説の段階です。次の情報をもとに、今週の確認を一手に絞ってください。

相手：${get("customer")}
困りごとの仮説：${get("need")}
渡せそうな成果物：${get("deliverable")}
使える時間：${get("availability")}
相手との距離：${contact}

1. 相手に支払う理由があるか、現時点の仮説を一文で言い換えてください。
2. 市場ニーズ・始めやすさ・AIに任せる作業・売上モデル・案件獲得の5項目を、それぞれ「分かっていること／未確認／確かめ方」に分けてください。売上は価格×件数で、価格と件数は仮定として扱ってください。
3. 知っている相手がいるなら、今のやり方と困る場面を聞く質問を一つ出してください。これから探すなら、公開募集を一件読むための検索語と、募集文で見る箇所を出してください。存在を確認していない募集やお客さんは作らないでください。
4. 今日できる一手を一つと、その完了の目印を一つ。確認の結果次第で候補を見直す条件も一つ添えてください。`;
    preview.hidden = false;
    preview.querySelector("[role=status]").textContent = "下の指示文をコピーして、ChatGPTへ貼ってください。";
    output.focus();
  });

  document.getElementById("save-prompt").addEventListener("click", () => {
    const url = URL.createObjectURL(new Blob(["\uFEFF", output.value], {type:"text/plain;charset=utf-8"}));
    const link = document.createElement("a");
    link.href = url;
    link.download = "最初の一手_ChatGPT指示文.txt";
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    preview.querySelector("[role=status]").textContent = "保存するファイルを開きました。";
  });
}
