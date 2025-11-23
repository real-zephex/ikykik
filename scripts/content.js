function extractQuizData() {
  const quizArray = [];
  const cards = document.querySelectorAll("div.Qr7Oae");

  cards.forEach((card) => {
    try {
      // Extract question text
      const questionElement = card.querySelector(
        "div > div.geS5n > div.z12JJ > div.M4DNQ > div > span",
      );
      const question = questionElement?.textContent?.trim();

      if (!question) return;

      // Extract options based on question type
      const options = [];

      // Check if it's a multiple choice question (radio buttons)
      const radioButtons = card.querySelectorAll(
        "div[role='radio'], div[role='checkbox']",
      );

      if (radioButtons.length > 0) {
        radioButtons.forEach((button) => {
          const optionText = button.getAttribute("aria-label");
          if (optionText) {
            options.push(optionText);
          }
        });
      }

      // If no options found via aria-label, try alternative selectors
      if (options.length === 0) {
        const optionLabels = card.querySelectorAll(
          "span.aDTYNe.snByac.OvPDhc, span.aDTYNe.snByac.n5vBHf",
        );

        optionLabels.forEach((label) => {
          const text = label.textContent?.trim();
          if (text) {
            options.push(text);
          }
        });
      }

      // Only add if we found a question
      if (question) {
        quizArray.push({
          question,
          options,
          type: options.length > 0 ? "multiple_choice" : "text",
        });
      }
    } catch (error) {
      console.error("Error extracting question:", error);
    }
  });

  return quizArray;
}

async function getTestAnswers(questions) {
  const res = await fetch("https://ai-api-lemon.vercel.app/data", {
    method: "POST",
    body: questions,
  });
  const response = await res.json();
  return response.parsed.correct_options;
}

function createAnswerIcon(testAnswers) {
  // Create container for the icon
  const iconContainer = document.createElement("div");
  iconContainer.style.cssText = `
    position: fixed;
    bottom: 20px;
    right: 20px;
    z-index: 9999;
    cursor: pointer;
    width: 40px;
    height: 40px;
    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
    border-radius: 50%;
    display: flex;
    align-items: center;
    justify-content: center;
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
    transition: all 0.3s ease;
    opacity: 0.7;
  `;

  // Info icon SVG
  iconContainer.innerHTML = `
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M12 16V12M12 8H12.01M22 12C22 17.5228 17.5228 22 12 22C6.47715 22 2 17.5228 2 12C2 6.47715 6.47715 2 12 2C17.5228 2 22 6.47715 22 12Z" stroke="white" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
    </svg>
  `;

  // Hover effect
  iconContainer.addEventListener("mouseenter", () => {
    iconContainer.style.opacity = "1";
    iconContainer.style.transform = "scale(1.1)";
  });

  iconContainer.addEventListener("mouseleave", () => {
    iconContainer.style.opacity = "0.7";
    iconContainer.style.transform = "scale(1)";
  });

  // Create answer panel
  const answerPanel = document.createElement("div");
  answerPanel.style.cssText = `
    position: fixed;
    bottom: 70px;
    right: 20px;
    z-index: 9998;
    background: white;
    border-radius: 12px;
    box-shadow: 0 8px 32px rgba(0, 0, 0, 0.2);
    max-width: 400px;
    max-height: 500px;
    overflow-y: auto;
    padding: 20px;
    display: none;
    font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
  `;

  // Create panel header
  const header = document.createElement("div");
  header.style.cssText = `
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 16px;
    padding-bottom: 12px;
    border-bottom: 2px solid #f0f0f0;
  `;

  const title = document.createElement("h3");
  title.textContent = "Test Answers";
  title.style.cssText = `
    margin: 0;
    font-size: 18px;
    font-weight: 600;
    color: #333;
  `;

  const closeBtn = document.createElement("span");
  closeBtn.textContent = "✕";
  closeBtn.style.cssText = `
    cursor: pointer;
    font-size: 20px;
    color: #999;
    transition: color 0.2s;
  `;
  closeBtn.addEventListener(
    "mouseenter",
    () => (closeBtn.style.color = "#333"),
  );
  closeBtn.addEventListener(
    "mouseleave",
    () => (closeBtn.style.color = "#999"),
  );

  header.appendChild(title);
  header.appendChild(closeBtn);
  answerPanel.appendChild(header);

  // Create answers list
  const answersList = document.createElement("div");

  if (testAnswers && testAnswers.length > 0) {
    testAnswers.forEach((answer, index) => {
      const answerItem = document.createElement("div");
      answerItem.style.cssText = `
        margin-bottom: 16px;
        padding: 12px;
        background: #f8f9fa;
        border-radius: 8px;
        border-left: 4px solid #667eea;
      `;

      const questionText = document.createElement("div");
      questionText.style.cssText = `
        font-weight: 600;
        color: #333;
        margin-bottom: 8px;
        font-size: 14px;
      `;
      questionText.textContent = answer.question;

      const answerText = document.createElement("div");
      answerText.style.cssText = `
        color: #28a745;
        font-size: 13px;
        display: flex;
        align-items: start;
        gap: 6px;
      `;
      answerText.innerHTML = `
        <span style="flex-shrink: 0;">✓</span>
        <span><strong>Option ${answer.option_number}:</strong> ${answer.option_text}</span>
      `;

      answerItem.appendChild(questionText);
      answerItem.appendChild(answerText);
      answersList.appendChild(answerItem);
    });
  } else {
    answersList.innerHTML = `
      <div style="text-align: center; color: #999; padding: 20px;">
        No answers available
      </div>
    `;
  }

  answerPanel.appendChild(answersList);

  // Toggle panel visibility
  let isPanelVisible = false;
  iconContainer.addEventListener("click", () => {
    isPanelVisible = !isPanelVisible;
    answerPanel.style.display = isPanelVisible ? "block" : "none";
  });

  closeBtn.addEventListener("click", (e) => {
    e.stopPropagation();
    isPanelVisible = false;
    answerPanel.style.display = "none";
  });

  // Close panel when clicking outside
  document.addEventListener("click", (e) => {
    if (!answerPanel.contains(e.target) && !iconContainer.contains(e.target)) {
      isPanelVisible = false;
      answerPanel.style.display = "none";
    }
  });

  return { iconContainer, answerPanel };
}

// Main execution
async function renderReadingTime(article) {
  if (!article) {
    return;
  }

  console.log("Extracting quiz data...");
  const quizData = extractQuizData();
  console.log("Quiz Data:", quizData);

  const questionString = quizData
    .filter((i) => i.type === "multiple_choice")
    .map((i) => {
      return `
    Ques: ${i.question}\n
    Options: ${i.options}\n
    `;
    })
    .join("\n===\n");
  console.log(questionString);

  const testAnswers = await getTestAnswers(questionString);
  console.log(testAnswers);

  // Remove any existing answer UI
  const existingIcon = document.getElementById("quiz-answer-icon");
  const existingPanel = document.getElementById("quiz-answer-panel");
  if (existingIcon) existingIcon.remove();
  if (existingPanel) existingPanel.remove();

  // Create and add the answer icon and panel
  const { iconContainer, answerPanel } = createAnswerIcon(testAnswers);
  iconContainer.id = "quiz-answer-icon";
  answerPanel.id = "quiz-answer-panel";

  document.body.appendChild(iconContainer);
  document.body.appendChild(answerPanel);

  return quizData;
}

const quizTest = renderReadingTime(document.querySelector(".o3Dpx"));

window.quizTest = quizTest;

const observer = new MutationObserver(() => {
  const updatedQuizTest = extractQuizData();
  if (updatedQuizTest.length > 0) {
    window.quizTest = updatedQuizTest;
    console.log("Quiz data updated:", updatedQuizTest);
  }
});

observer.observe(document.querySelector(".o3Dpx") || document.body, {
  childList: true,
  subtree: true,
});
