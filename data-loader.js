/**
 * data-loader.js - المسؤول عن جلب الأسئلة باستخدام XMLHttpRequest
 */
import { ExamState } from './state.js';

// مصفوفة تخزين الأسئلة عالمياً ليسهل الوصول إليها
window.allQuestions = []; 

/**
 * دالة تحميل الأسئلة
 */
export function loadExamData() {
    return new Promise((resolve, reject) => {
        var xhr = new XMLHttpRequest(); 
        
        xhr.onreadystatechange = function () {
            if (xhr.readyState == 4) {
                if (xhr.status == 200) {
                    window.allQuestions = JSON.parse(xhr.responseText);
                    console.log("Questions Loaded Successfully");
                    resolve(window.allQuestions); 
                } else {
                    reject("Failed to load questions: " + xhr.status);
                }
            }
        };

        xhr.open("GET", "questions.json", true);
        xhr.send();
    });
}

/**
 * دالة عرض السؤال في واجهة المستخدم
 */
export function displayQuestions(questions, index) {
    var container = document.getElementById("options-container"); 
    var titleContainer = document.getElementById("question-text");

    if (!container || !titleContainer || !questions || !questions[index]) return;

    let q = questions[index];

    titleContainer.textContent = q.question || q.text;
    
    container.innerHTML = ""; 

    q.options.forEach(function (opt, i) {
        var label = document.createElement("label");
        label.className = "option-label"; 
        label.style.display = "block";
        label.style.marginBottom = "15px";
        label.style.cursor = "pointer";

        var radio = document.createElement("input");
        radio.type = "radio";
        radio.name = "exam-option";
        radio.value = i;
        radio.style.marginLeft = "10px";

        if (ExamState.examProgress.answers[index] === i) {
            radio.checked = true;
        }

        radio.addEventListener("change", function () {
            ExamState.examProgress.answers[index] = i;
        });

        label.appendChild(radio);
        label.appendChild(document.createTextNode(opt));
        
        container.appendChild(label);
    });
}