function toggleEdit(taskId) {
    // 1. Находим нужную строку списка по ID
    let liElement = document.getElementById('task-' + taskId)

    // 2. Находим внутри неё оба режима
    let viewDiv = liElement.querySelector('.view-mode');
    let editDiv = liElement.querySelector('.edit-mode');

    // 3. Если режим редактирования скрыт -> показать его
    if (editDiv.style.display === 'block') {
        editDiv.style.display = 'none';
        viewDiv.style.display = 'block';
    } 
    // 4. Иначе ->  прячем его и возвращаем текст
    else { 
        viewDiv.style.display = 'none';
        editDiv.style.display = 'block';

        // Сразу ставим курсор в поле ввода для удобства
        editDiv.querySelector('input').focus();
    }
}


async function addTask(event) {
    event.preventDefault(); // Остановка перезагрузки страницы

    const form = event.target;
    const titleInput = document.getElementById('task-title-input');
    const title = titleInput.value;
    const csrfToken = form.querySelector('[name=csrfmiddlewaretoken]').value;

    if (!title) return; // Если title пустой, то ничего не происходит

    try {
        const response = await fetch('', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/x-www-form-urlencoded',
                'X-Requested-With': 'XMLHttpRequest',
                'X-CSRFToken': csrfToken
            },
            body: new URLSearchParams({
                'task_title': title
            })
        });

        const data = await response.json();

        if (data.status === 'success') {
            titleInput.value = ''; // Очистка поля ввода

            const taskList = document.querySelector('.all-tasks ul'); // Нахождение списка задач

            // Создание HTML-кода для новой задачи в списке
            const newTaskHTML = `
                <li id="task-${data.id}">
                    <div class="view-mode">
                        <div class="task-info">
                            <button type="button" class="standard-all-tasks-btn" onclick="completeTask('${data.id}')">
                                <span class="circle-btn"></span>
                            </button>
                            <div class="task-text">
                                ${data.title}
                            </div>
                        </div>
                        
                        <div class="task-control-elements">
                            <button type="button" class="standard-all-tasks-btn control-btn" onclick="toggleEdit('${data.id}')">[Редагувати]</button>
                            <button type="button" class="standard-all-tasks-btn control-btn" onclick="deleteTask('${data.id}')">[Видалити]</button>
                        </div>
                        <div class="just-line"></div>
                    </div>

                    <div class="edit-mode" style="display: none;">
                        
                    </div>
                </li>`;

            taskList.insertAdjacentHTML('afterbegin', newTaskHTML);
        }
    } catch (error) {
        console.error("Помилка:", error);
    }

}


function editTask(event, taskId) {
    // 1. ОСТАНАВЛИВАЕМ перезагрузку страницы
    event.preventDefault(); 

    // 2. Находим форму и данные
    let form = document.getElementById('form-' + taskId);
    let newTitle = form.querySelector('input[name="title"]').value;
    
    // Нам обязательно нужен токен защиты (CSRF), иначе Django не пустит
    let csrfToken = form.querySelector('input[name="csrfmiddlewaretoken"]').value;

    // 3. Отправляем "письмо" (запрос) на сервер
    // fetch - это современный способ делать AJAX
    fetch(`/edit/${taskId}/`, { // Убедись, что этот URL совпадает с твоим urls.py
        method: 'POST',
        headers: {
            'Content-Type': 'application/x-www-form-urlencoded',
            'X-CSRFToken': csrfToken
        },
        // Превращаем данные в строку для отправки
        body: new URLSearchParams({
            'task_title': newTitle // Имя должно совпадать с тем, что ждем во views.py
        })
    })
    .then(response => response.json()) // 4. Ждем ответ от сервера в формате JSON
    .then(data => {
        if (data.status === 'success') {
            // 5. ЕСЛИ ВСЁ ОК:
            
            // а) Обновляем текст в режиме просмотра (визуально)
            let taskItem = document.getElementById('task-' + taskId);
            let textElement = taskItem.querySelector('.task-text');
            textElement.innerText = newTitle; // Вставляем новый текст
            
            // б) Закрываем редактор (используем ту функцию, что уже написали)
            toggleEdit(taskId);
        } else {
            alert('Помилка: ' + data.message);
        }
    })
    .catch(error => console.error('Ошибка:', error));
}


async function deleteTask(taskId) {
    const csrfToken = document.querySelector('[name=csrfmiddlewaretoken]').value;

    try {
        // Отправляем запрос
        const response = await fetch(`/delete/${taskId}/`, {
            method: 'DELETE',
            headers: {
                'X-CSRFToken': csrfToken,
                'X-Requested-With': 'XMLHttpRequest'
            }
        });

        if (response.ok) {
            document.getElementById(`task-${taskId}`).remove();
        } else {
            alert("Помилка при видаленні");
        }
    } catch (error) {
        console.error("Ошибка:", error);
        alert("Не вдалося з'єднатися з сервером");
    }
}


async function completeTask(taskId) {
    const csrfToken = document.querySelector('[name=csrfmiddlewaretoken]').value;

    try {
        const response = await fetch(`/complete/${taskId}/`, {
            method: 'PATCH',
            headers: {
                'X-CSRFToken': csrfToken,
                'X-Requested-With': 'XMLHttpRequest'
            }
        });

        if (response.ok) {
            const taskItem = document.getElementById(`task-${taskId}`);
            const circleBtn = taskItem.querySelector('.circle-btn');
            const taskText = taskItem.querySelector('.task-text');

            circleBtn.classList.toggle('circle-btn-completed');
            taskText.classList.toggle('completed');
        } else {
            alert("Помилка при позначці виконаним")
        }
    } catch (error) {
        console.error("Помилка:", error);
        alert("Не вдалося з'єднатися з сервером");
    }
}