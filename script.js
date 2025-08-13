let tasks = [];

// DOM Elements

const taskForm = document.getElementById("taskForm");
const taskDescription = document.getElementById("taskDescription");
const taskDueDate = document.getElementById("taskDueDate");
const taskList = document.getElementById("taskList");
const filterInputs = document.querySelectorAll('input[name="filter"]');

// get missions from local storage
document.addEventListener("DOMContentLoaded", function () {
  loadTasks();
  renderTasks();
});

// Form Submit olayını yakalama

taskForm.addEventListener("submit", function (e) {
  e.preventDefault();
  addTask();
});

// Filtreleme olaylarını yakala
filterInputs.forEach((input) => {
  input.addEventListener("change", function () {
    renderTasks();
  });
});

// Yeni görev ekleme fonksiyonu
function addTask() {
  const description = taskDescription.value.trim();
  const dueDate = taskDueDate.value;

  if (!description || !dueDate) return;

  const newTask = {
    id: Date.now(),
    description: description,
    dueDate: dueDate,
    completed: false,
    createdAt: new Date().toISOString(),
  };

  tasks.push(newTask);
  saveTasks();
  renderTasks();
  taskForm.reset();
}

// Görevleri local storage'a kaydetme

function saveTasks() {
  localStorage.setItem("tasks", JSON.stringify(tasks));
}
//Görevleri local storage'dan yükle

function loadTasks() {
  const savedTasks = localStorage.getItem("tasks");
  if (savedTasks) {
    tasks = JSON.parse(savedTasks);
  }
}

//Görevleri ekranda göster
function renderTasks() {
  const currentFilter = document.querySelector(
    'input[name="filter"]:checked'
  ).value;

  let filteredTasks = tasks;
  if (currentFilter === "active") {
    filteredTasks = tasks.filter((task) => !task.completed);
  } else if (currentFilter === "completed") {
    filteredTasks = tasks.filter((task) => task.completed);
  }
  if (filteredTasks.length === 0) {
    taskList.innerHTML = '<div class="empty-state">Henüz bir görev yok</div>';
    return;
  }
  taskList.innerHTML = filteredTasks
    .map(
      (task) => `
        <div class="task-item ${task.completed ? "completed" : ""}">
            <input type="checkbox" class="task-checkbox" ${
              task.completed ? "checked" : ""
            } 
                   onchange="toggleTask(${task.id})">
            <div class="task-content">
                <div class="task-description">${task.description}</div>
                <div class="task-due-date">Son Tarih: ${formatDate(
                  task.dueDate
                )}</div>
            </div>
            <div class="task-actions">
                <button class="btn-edit" onclick="editTask(${
                  task.id
                })">Düzenle</button>
                <button class="btn-delete" onclick="deleteTask(${
                  task.id
                })">Sil</button>
            </div>
        </div>
    `
    )
    .join("");
}

// Görev durumunu değiştir (tamamlandı / tamamlanmadı)
function toggleTask(id) {
  const taskIndex = tasks.findIndex((task) => task.id === id);
  if (taskIndex !== -1) {
    tasks[taskIndex].completed = !tasks[taskIndex].completed;
    saveTasks();
    renderTasks();
  }
}

//Görev silme
function deleteTask(id) {
  if (confirm("Bu görevi silmek istediğinize emin misiniz?")) {
    tasks = tasks.filter((task) => task.id !== id);
    saveTasks();
    renderTasks();
  }
}
// Görev düzenleme
function editTask(id) {
  const task = tasks.find((t) => t.id === id);
  if (task) {
    taskDescription.value = task.description;
    taskDueDate.value = task.dueDate;

    // Form'u düzenleme moduna al
    const submitBtn = taskForm.querySelector('button[type="submit"]');
    submitBtn.textContent = "Güncelle";
    submitBtn.dataset.editId = id;

    // SUbmit olayını geçici olarak değiştir
    taskForm.removeEventListener("submit", addTask);
    taskForm.addEventListener("submit", updateTask);
  }
}

//Görev güncelleme
function updateTask(e) {
  e.preventDefault();
  const editId = parseInt(
    e.target.querySelector('button[type="submit"]').dataset.editId
  );

  const taskIndex = tasks.findIndex((task) => task.id === editId);
  if (taskIndex !== -1) {
    tasks[taskIndex].description = taskDescription.value.trim();
    tasks[taskIndex].dueDate = taskDueDate.value;

    saveTasks();
    renderTasks();
    taskForm.reset();

    // Form'u normal moda geri al
    const submitBtn = taskForm.querySelector('button[type="submit"]');
    submitBtn.textContent = "Görev Ekle";
    delete submitBtn.dataset.editId;

    taskForm.removeEventListener("submit", updateTask);
    taskForm.addEventListener("submit", addTask);
  }
}

// Tarih formatlama fonksiyonu
function formatDate(dateString) {
  const date = new Date(dateString);
  return date.toLocaleDateString("tr-TR");
}
