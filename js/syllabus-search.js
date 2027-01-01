const form = document.getElementById("syllabus-search-form");
const departmentSelect = document.getElementById("department-select");
const gradeSelect = document.getElementById("grade-select");
const keywordInput = document.getElementById("syllabus-keyword");
const status = document.getElementById("syllabus-search-status");
const resultsTable = document.querySelector(".syllabus-search__results table");
const resultsBody = document.getElementById("syllabus-search-results");

form.addEventListener("submit", async (event) => {
  event.preventDefault();

  const searchButton = form.querySelector('button[type="submit"]');
  searchButton.disabled = true;
  resultsTable.hidden = true;
  resultsBody.replaceChildren();
  status.textContent = "検索中...";

  try {
    const response = await fetch("https://api.mk0214.net/subject_map");
    if (!response.ok) {
      throw new Error(`科目データを取得できませんでした: HTTP ${response.status}`);
    }

    const data = await response.json();
    if (!Array.isArray(data)
      || !data.every((subject) => subject && typeof subject === "object")) {
      throw new Error("科目データの形式が正しくありません。");
    }

    const department = departmentSelect.value;
    const grade = gradeSelect.value;
    const keyword = keywordInput.value.trim().toLocaleLowerCase();
    const normalizedGrade = grade.replace(/^0+(?=\d)/, "");
    const departmentNames = {
      M: "機械工学科",
      E: "電気工学科",
      D: "電子工学科",
      J: "情報工学科",
      C: "物質工学科",
    };
    const subjects = data.flatMap((subject) => {
      const searchableName = (subject.name || "").toLocaleLowerCase();
      const offerings = Object.values(subject.ID || {})
        .filter(Array.isArray)
        .flat()
        .filter((offering) =>
          offering
          && (!department || offering.class === department)
          && (!normalizedGrade || String(offering.grade) === normalizedGrade)
        );

      if (offerings.length === 0 || (keyword && !searchableName.includes(keyword))) {
        return [];
      }

      return [{
        subject,
        target: [...new Set(offerings.map((offering) =>
          `${departmentNames[offering.class] || offering.class}（第${offering.grade}学年）`
        ))].join("、"),
      }];
    });

    if (subjects.length === 0) {
      status.textContent = "該当する科目はありません。";
      return;
    }

    const rows = document.createDocumentFragment();
    for (const result of subjects) {
      const row = document.createElement("tr");
      const nameCell = document.createElement("td");
      const targetCell = document.createElement("td");

      nameCell.textContent = result.subject.name || "";
      targetCell.textContent = result.target;
      row.append(nameCell, targetCell);
      rows.append(row);
    }

    resultsBody.replaceChildren(rows);
    resultsTable.hidden = false;
    status.textContent = `${subjects.length}件の科目が見つかりました。`;
  } catch (error) {
    console.error("シラバス検索に失敗しました。", error);
    const details = error instanceof Error ? ` (${error.message})` : "";
    status.textContent = `科目データを取得できませんでした。APIの接続先とCORS設定を確認してください。${details}`;
  } finally {
    searchButton.disabled = false;
  }
});
