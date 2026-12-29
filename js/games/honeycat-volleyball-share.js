(function () {
    const translations = {
        en: {
            title: "Match Result",
            mode: "Mode",
            solo: "1P vs CPU",
            local: "Local 2-player",
            difficulty: "CPU difficulty",
            version: "CPU version",
            notApplicable: "Not applicable",
            copy: "Copy result URL",
            image: "Download result image",
            pdf: "Print / Save PDF",
            back: "Back to game",
            copied: "Result URL copied.",
            copyError: "Could not copy the URL. Select and copy it from the address bar.",
            invalid: "This result link is invalid or incomplete.",
            documentTitle: "Honeycat Volleyball Result | Honeycat Arcade"
        },
        zh: {
            title: "對戰戰績",
            mode: "模式",
            solo: "單人 vs 電腦",
            local: "本機雙人",
            difficulty: "電腦強度",
            version: "電腦版本",
            notApplicable: "不適用",
            copy: "複製戰績網址",
            image: "下載戰績圖片",
            pdf: "列印／儲存 PDF",
            back: "返回遊戲",
            copied: "戰績網址已複製。",
            copyError: "無法複製網址，請從網址列選取並複製。",
            invalid: "此戰績網址無效或資料不完整。",
            documentTitle: "蜂蜜貓打排球戰績｜Honeycat Arcade"
        }
    };

    const difficultyLabels = {
        superEasy: ["超簡單", "Super Easy"],
        easy: ["輕鬆", "Easy"],
        normal: ["標準", "Normal"],
        hard: ["挑戰", "Hard"],
        master: ["極限", "Master"]
    };
    const params = new URLSearchParams(window.location.search);
    let result;
    try {
        result = JSON.parse(params.get("result") || "null");
    } catch {
        result = null;
    }

    const isValid = result &&
        typeof result.name === "string" &&
        result.name.trim().length > 0 &&
        Number.isInteger(result.honeycatScore) &&
        result.honeycatScore >= 0 &&
        Number.isInteger(result.opponentScore) &&
        result.opponentScore >= 0 &&
        (result.mode === "cpu" || result.mode === "pvp") &&
        (
            result.mode === "pvp" ||
            (
                Object.prototype.hasOwnProperty.call(
                    difficultyLabels,
                    result.difficulty
                ) &&
                typeof result.computerVersion === "string" &&
                /^\d+\.\d+\.\d+$/.test(result.computerVersion)
            )
        );

    const errorMessage = document.getElementById("errorMessage");
    const resultCard = document.getElementById("resultCard");
    const actions = document.getElementById("resultActions");

    if (!isValid) {
        resultCard.hidden = true;
        actions.hidden = true;
        errorMessage.textContent = translations.zh.invalid;
        errorMessage.hidden = false;
        return;
    }

    const language = result.language === "en" ? "en" : "zh";
    const text = translations[language];
    document.documentElement.lang = language === "en" ? "en" : "zh-Hant";
    document.title = text.documentTitle;

    function setText(id, value) {
        document.getElementById(id).textContent = value;
    }

    setText("pageTitle", text.title);
    setText("playerName", result.name.trim());
    setText("score", `${result.honeycatScore} : ${result.opponentScore}`);
    setText("modeLabel", text.mode);
    setText("modeValue", result.mode === "cpu" ? text.solo : text.local);
    setText("difficultyLabel", text.difficulty);
    setText(
        "difficultyValue",
        result.mode === "cpu"
            ? difficultyLabels[result.difficulty][language === "en" ? 1 : 0]
            : text.notApplicable
    );
    setText("versionLabel", text.version);
    setText(
        "versionValue",
        result.mode === "cpu" ? result.computerVersion : text.notApplicable
    );

    document.getElementById("copyButton").textContent = text.copy;
    document.getElementById("imageButton").textContent = text.image;
    document.getElementById("pdfButton").textContent = text.pdf;
    document.querySelector(".result-actions a").textContent = text.back;

    const feedback = document.getElementById("feedback");
    document.getElementById("copyButton").addEventListener("click", async () => {
        try {
            await navigator.clipboard.writeText(window.location.href);
            feedback.textContent = text.copied;
        } catch (error) {
            feedback.textContent = text.copyError;
            console.error("Honeycat Arcade: Unable to copy volleyball result URL.", error);
        }
    });

    document.getElementById("imageButton").addEventListener("click", () => {
        const canvas = document.createElement("canvas");
        canvas.width = 1200;
        canvas.height = 630;
        const context = canvas.getContext("2d");
        if (!context) {
            feedback.textContent = language === "en"
                ? "Could not create the result image."
                : "無法產生戰績圖片。";
            return;
        }

        context.fillStyle = "#f5f5f7";
        context.fillRect(0, 0, canvas.width, canvas.height);
        context.fillStyle = "#ffffff";
        context.strokeStyle = "rgba(29, 29, 31, 0.08)";
        context.lineWidth = 2;
        context.beginPath();
        context.moveTo(78, 44);
        context.arcTo(1156, 44, 1156, 586, 34);
        context.arcTo(1156, 586, 44, 586, 34);
        context.arcTo(44, 586, 44, 44, 34);
        context.arcTo(44, 44, 1156, 44, 34);
        context.closePath();
        context.fill();
        context.stroke();

        context.textAlign = "center";
        context.fillStyle = "#a36316";
        context.font = "700 22px -apple-system, BlinkMacSystemFont, sans-serif";
        context.fillText("HONEY CAT ARCADE · VOLLEYBALL", 600, 112);
        context.fillStyle = "#1d1d1f";
        context.font = "700 46px -apple-system, BlinkMacSystemFont, sans-serif";
        context.fillText(language === "en" ? "Match Result" : "對戰戰績", 600, 178);
        context.fillStyle = "#6e6e73";
        context.font = "500 28px -apple-system, BlinkMacSystemFont, sans-serif";
        context.fillText(result.name.trim(), 600, 238, 980);
        context.fillStyle = "#1d1d1f";
        context.font = "750 100px -apple-system, BlinkMacSystemFont, sans-serif";
        context.fillText(
            `${result.honeycatScore}  :  ${result.opponentScore}`,
            600,
            370
        );
        context.fillStyle = "#6e6e73";
        context.font = "600 21px -apple-system, BlinkMacSystemFont, sans-serif";
        const difficulty = result.mode === "cpu"
            ? difficultyLabels[result.difficulty][language === "en" ? 1 : 0]
            : text.notApplicable;
        const version = result.mode === "cpu"
            ? result.computerVersion
            : text.notApplicable;
        context.fillText(
            `${text.mode}: ${result.mode === "cpu" ? text.solo : text.local}`,
            600,
            438,
            1000
        );
        context.fillText(
            `${text.difficulty}: ${difficulty}   ·   ${text.version}: ${version}`,
            600,
            478,
            1000
        );
        context.fillStyle = "#a1a1a6";
        context.font = "600 17px -apple-system, BlinkMacSystemFont, sans-serif";
        context.fillText("Honeycat Arcade", 600, 532);

        canvas.toBlob(blob => {
            if (!blob) {
                feedback.textContent = language === "en"
                    ? "Could not export the result image."
                    : "無法匯出戰績圖片。";
                return;
            }
            const objectUrl = URL.createObjectURL(blob);
            const link = document.createElement("a");
            link.href = objectUrl;
            link.download = "honeycat-volleyball-result.png";
            link.click();
            window.setTimeout(() => URL.revokeObjectURL(objectUrl), 1000);
        }, "image/png");
    });

    document.getElementById("pdfButton").addEventListener("click", () => {
        window.print();
    });
})();
