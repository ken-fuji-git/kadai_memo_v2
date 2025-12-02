

//1.Save クリックイベント
$("#t_btn").on("click", function () {
    const mWord = $("#m_word").val();
    const rWord = $("#r_word").val();
    const age = $("#age").val();
    const ageNum = Number(age);


    const data = {
        mWord: mWord,
        rWord: rWord,
        age: age
    };

    //const value = [mWord,rWord,age];

    console.dir(data);

    if (mWord.length === 0 || rWord.length === 0 || ageNum === 0) {
        alert("項目を入力してくださいね");
    } else {
        // 配列をJSON文字列にして保存
        localStorage.setItem(mWord, JSON.stringify(data));
        //localStorage.setItem(key,value);
        const html = '<tr><td>' + mWord + '</td><td>' + rWord + '</td><td>' + age + '</td></tr>';
        $("#list").append(html);

        //フォームをクリア
        $("#m_word").val("");//空文字入れて消す
        $("#r_word").val("");//空文字入れて消す
        $("#age").val(0);//初期値
    }
});

//2.clear クリックイベント
$("#c_btn").on("click", function () {
    localStorage.clear();
    $("#list").empty();
    $("#key").val("");//空文字入れて消す
    $("#memo").val("");//空文字入れて消す
    $("#age").val(0);//初期値
});

//3.ページ読み込み：保存データ取得表示
for (let i = 0; i < localStorage.length; i++) {
    const key = localStorage.key(i);//key名
    const json = localStorage.getItem(key);

    const data = JSON.parse(json);   // ← ここで配列に戻す

    //コンソールで確認
    console.log("key      ", key);
    console.log("data     ", data);
    console.log("mWord    ", data.mWord);
    console.log("rWord    ", data.rWord);
    console.log("age      ", data.age);

    const html = '<tr><td>' + data.mWord + '</td><td>' + data.rWord + '</td><td>' + data.age + '</td></tr>';
    $("#list").append(html);
}

// =======================
// クイズ機能 ここから　（※ChatGPTに聞きまくりです。。）
// =======================

// 配列をシャッフルする簡単な関数（選択肢をランダム並び替え用）
function shuffle(array) {
    for (let i = array.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [array[i], array[j]] = [array[j], array[i]];
    }
    return array;
}

// クイズ1問を作る関数
function makeQuiz() {
    const items = [];

    // localStorage からすべてのデータを読み出し
    for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i);
        const json = localStorage.getItem(key);

        if (!json) continue;

        try {
            const data = JSON.parse(json);
            // 期待する形のデータだけ使う
            if (data.mWord && data.rWord) {
                items.push(data);
            }
        } catch (e) {
            // JSONじゃないものが入っていた場合はスキップ
            continue;
        }
    }

    // 4件未満ならクイズできない
    if (items.length < 4) {
        alert("クイズをするには、少なくとも4件以上登録してください。");
        return;
    }

    // --- 正解データを1件ランダムに選ぶ ---
    const correctIndex = Math.floor(Math.random() * items.length);
    const correctItem = items[correctIndex]; // { mWord, rWord, age }

    // --- 選択肢用の rWord を集める（正解 + 不正解3つ）---
    const choices = [correctItem.rWord];

    while (choices.length < 4) {
        const idx = Math.floor(Math.random() * items.length);
        const candidate = items[idx].rWord;
        // 同じ rWord が重ならないようにチェック
        if (!choices.includes(candidate)) {
            choices.push(candidate);
        }
    }

    // 選択肢の並びをランダムに
    shuffle(choices);

    // --- 画面に問題と選択肢を表示 ---
    $("#quiz-question").text('「' + correctItem.mWord + '」の正しい言葉はどれ？');
    $("#quiz-result").text("");          // 前の結果をクリア
    $("#quiz-choices").empty();          // 前の選択肢をクリア

    // 各選択肢ボタンを作成
    choices.forEach(function (choiceText) {
        const $btn = $("<button></button>")
            .text(choiceText)
            .on("click", function () {
                const selected = $(this).text();
                if (selected === correctItem.rWord) {
                    $("#quiz-result").text("正解！");
                } else {
                    $("#quiz-result").text('ざんねん！ 正解は「' + correctItem.rWord + '」でした。');
                }
            });

        $("#quiz-choices").append($btn);
    });
}

// 「クイズスタート」ボタンが押されたら1問出題
$("#quiz-start").on("click", function () {
    makeQuiz();
});
