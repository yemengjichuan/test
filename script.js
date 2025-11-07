const LR_CARDS = ["01","20","30","40","45","47","55","59"];
const CP_CARDS = ["61","62","63","64","65","66","67","68","69","70"];
const SR_CARDS = ["03","08","14","15","18","22","27","35","42","50","57","60"];

document.getElementById("searchBtn").addEventListener("click", () => {
    const inputNumbers = document.getElementById("inputNumbers").value.trim();
    const resultDiv = document.getElementById("result");
    resultDiv.innerHTML = "";

    if (!inputNumbers) {
        resultDiv.textContent = "数字を入力してください。";
        return;
    }

    // 入力をpを無視して正規化
    const numbers = inputNumbers.split(",").map(n => n.trim().replace("p",""));

    let foundResults = [];

    for (const [setName, arr] of Object.entries(allCylinderSets)) {
        for (let i = 0; i <= arr.length - numbers.length; i++) {
        const segment = arr.slice(i, i + numbers.length);

        // pやスラッシュを考慮して比較
        const match = numbers.every((num, idx) => {
            return segment[idx].split("/").some(n => n.replace("p","") === num);
        });

        if (match) {
            const nextCardRaw = arr[i + numbers.length] || "なし";
            const nextCard = nextCardRaw.replace("p","").split("/")[0]; // 画像用
            const lrCards = getCardsUntilTarget(arr, i + numbers.length, LR_CARDS);
            const distanceLR = lrCards.length;
            const distanceCP = findNextDistance(arr, i + numbers.length, CP_CARDS);
            const distanceSR = findNextDistance(arr, i + numbers.length, SR_CARDS);

            foundResults.push({
            set: setName,
            startIndex: i + 1,
            nextCard,
            lrCards,
            distanceLR,
            distanceCP,
            distanceSR
            });
        }
        }
    }

    if (foundResults.length === 0) {
        resultDiv.textContent = "一致するカードが見つかりません。";
        return;
    }

    // 結果表示（スマホ向け）
    resultDiv.innerHTML = foundResults.map(r => `
        <div style="margin-bottom:20px;">
        <strong>${r.set}</strong>（開始位置 ${r.startIndex}枚目）<br>
        次のカード：
        <div style="overflow-x:auto;">
            <img src="img/${r.nextCard.padStart(2,"0")}.jpg" alt="カード${r.nextCard}" style="height:200px; margin:5px 0;">
        </div>
        LRまで：${r.distanceLR}枚
        <div style="overflow-x:auto; display:flex; gap:5px; padding:5px 0;">
            ${r.lrCards.map(c => `<img src="img/${c.replace("p","").padStart(2,"0")}.jpg" alt="カード${c}" style="height:100px;">`).join("")}
        </div>
        CPまで：${r.distanceCP}<br>
        SRまで：${r.distanceSR}
        </div>
    `).join("");
});

// LRまでのカード取得（pやスラッシュを考慮）
function getCardsUntilTarget(arr, startIndex, targetArray) {
    let cards = [];
    for (let i = startIndex; i < arr.length; i++) {
        cards.push(arr[i]);
        if (targetArray.some(t => arr[i].split("/").some(n => n.replace("p","") === t))) {
        break;
        }
    }
    return cards;
}

// 距離取得（pやスラッシュを考慮）
function findNextDistance(arr, startIndex, targetArray) {
    for (let i = startIndex; i < arr.length; i++) {
        if (targetArray.some(t => arr[i].split("/").some(n => n.replace("p","") === t))) {
        return `${i - startIndex + 1}枚 (${arr[i]})`;
        }
    }
    return "なし";
}
