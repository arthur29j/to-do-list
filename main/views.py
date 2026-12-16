from django.shortcuts import render, redirect, get_object_or_404
from django.http import JsonResponse

from .models import Task


def task_list(request):
    if request.method == 'POST':
        title = request.POST.get('task_title')
        if title:
            task = Task.objects.create(title=title)
            
            # Если был AJAX запрос
            if request.headers.get('x-requested-with') == 'XMLHttpRequest':
                return JsonResponse({
                    'status': 'success',
                    'id': task.pk,
                    'title': task.title
                })
        return redirect('task_list')
    
    tasks = Task.objects.all().order_by('-id')
    
    context = {
        'tasks': tasks
    }
    
    return render(request, 'main/task_list.html', context)


def complete_task(request, task_id):
    task = get_object_or_404(Task, id=task_id)
    
    task.completed = not task.completed
    
    task.save()
    
    # return redirect('task_list')
    return JsonResponse({
        'status': 'success'
    })


def delete_task(request, task_id):
    task = get_object_or_404(Task, id=task_id)
    
    task.delete()
    
    # return redirect('task_list')
    return JsonResponse({
        'status': 'success'
    })


# def edit_task(request, task_id):
#     task = get_object_or_404(Task, id=task_id)
    
#     if request.method == 'POST':
#         task.title = request.POST.get('task_title')
#         if task.title:
#             task.save()
#         return redirect('task_list')
    
#     context = {
#         'task': task
#     }
    
#     return render(request, 'main/edit_task.html', context)


# Новый вариант
def edit_task(request, task_id):
    # Получаем таску или 404
    task = get_object_or_404(Task, id=task_id)
    
    if request.method == 'POST':
        new_title = request.POST.get('task_title')
        
        # Проверяем, что текст не пустой
        if new_title:
            task.title = new_title
            task.save()
            # ГЛАВНОЕ: Возвращаем JSON вместо redirect
            return JsonResponse({
                'status': 'success',
                'new_title': task.title
            })
        else:
            return JsonResponse({
                'status': 'error',
                'message': 'Пустой текст!'
            })
    
    return JsonResponse({
        'status': 'error',
        'message': 'Неверный метод'
    })