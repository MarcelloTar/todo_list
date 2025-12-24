const express = require('express')
const router = express.Router()
const Task = require('../models/task')
const {validateTask, validateObjectId} = require('../middleware/validation')

// GET /api/tasks - отримати всі завдання з фільтрами



/**
 * @swagger
 * /api/tasks:
 *   get:
 *     summary: Отримати список завдань
 *     description: >
 *       Повертає список завдань з можливістю фільтрації за пріоритетом
 *       та сортування за датою або пріоритетом.
 *     tags:
 *       - Tasks
 *     parameters:
 *       - in: query
 *         name: priority
 *         schema:
 *           type: string
 *           enum: [high, medium, low]
 *         description: Фільтрація завдань за пріоритетом
 *       - in: query
 *         name: sortBy
 *         schema:
 *           type: string
 *           enum: [data, priority]
 *         description: Сортування завдань (data — за датою, priority — за пріоритетом)
 *     responses:
 *       200:
 *         description: Успішне отримання списку завдань
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 tasks:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       _id:
 *                         type: string
 *                         example: "65b1a3f5e1c8a9c12a123456"
 *                       title:
 *                         type: string
 *                         example: "Зробити домашнє завдання"
 *                       priority:
 *                         type: string
 *                         example: "high"
 *                       data:
 *                         type: string
 *                         example: "2025-01-01T12:00:00.000Z"
 *       500:
 *         description: Помилка сервера
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: false
 *                 message:
 *                   type: string
 *                   example: "помилка отримання завдань"
 *                 error:
 *                   type: string
 *                   example: "Internal Server Error"
 */




router.get('/', async (req, res) => {
    try {
        const {priority, sortBy} = req.query
        let query = {}

        if (priority) {
            query.priority = priority
        }

        let tasks 
        
        if (sortBy === 'data') {
            tasks = await Task.find(query).sort({data: -1})
        } else {
            tasks = await Task.find(query)
        }
        
        if(sortBy === 'priority') {
            const priorityOrder = {'high': 1, 'medium': 2, 'low': 3}
            const allTasks = await tasks
            const sortedTasks = allTasks.sort((a, b) => priorityOrder[a.priority] - priorityOrder[b.priority])
            return res.json({
                success: true,
                tasks: sortedTasks
            })

        }

        const result = await tasks

        return res.json({
            success: true,
            tasks: result
        })
    } catch (err) {
        return res.status(500).json({
            success: false,
            message:'помилка отримання завдань',
            error: err.message           
        })
    }
})


// POST /api/tasks - створити нове завдання

/**
 * @swagger
 * /api/tasks/:
 *   post:
 *     summary: Створити нове завдання
 *     description: >
 *       Створює нове завдання. Поля priority та date є необовʼязковими —
 *       якщо їх не передати, будуть використані значення за замовчуванням.
 *     tags:
 *       - Tasks
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - title
 *             properties:
 *               title:
 *                 type: string
 *                 example: "Зробити домашнє завдання"
 *               description:
 *                 type: string
 *                 example: "Математика та інформатика"
 *               priority:
 *                 type: string
 *                 enum: [high, medium, low]
 *                 example: "medium"
 *               date:
 *                 type: string
 *                 format: date
 *                 example: "2025-02-10"
 *     responses:
 *       200:
 *         description: Завдання успішно створене
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 message:
 *                   type: string
 *                   example: "Завдання успішно створене"
 *                 task:
 *                   type: object
 *                   properties:
 *                     _id:
 *                       type: string
 *                       example: "65b1a3f5e1c8a9c12a123456"
 *                     title:
 *                       type: string
 *                       example: "Зробити домашнє завдання"
 *                     description:
 *                       type: string
 *                       example: "Математика та інформатика"
 *                     priority:
 *                       type: string
 *                       example: "low"
 *                     date:
 *                       type: string
 *                       example: "2025-02-10"
 *       400:
 *         description: Помилка створення завдання
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: false
 *                 message:
 *                   type: string
 *                   example: "Помилка створення завдання"
 *                 error:
 *                   type: string
 *                   example: "Validation error"
 */




router.post('/', validateTask, async (req, res) => {
    try {
        const {title, description, priority, date} = req.body

        const newTask = await Task.create({
            title,
            description : description || '',
            priority: priority || 'low',
            date: date || new Date().toISOString().split('T')[0]
        })

        return res.json({
            success: true,
            message: 'Завдання успішно створене',
            task: newTask
        })
    } catch (err) {
        return err.status(400).json({
            success: false,
            message: 'Помилка створення завдання',
            error: err.message
        })
    }
})


// PUT /api/tasks/:id - оновлює завдання 


/**
 * @swagger
 * /api/tasks/{id}:
 *   put:
 *     summary: Оновити завдання
 *     description: >
 *       Оновлює існуюче завдання за його ID.
 *       Використовує валідацію ObjectId та даних завдання.
 *     tags:
 *       - Tasks
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: MongoDB ObjectId завдання
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - title
 *             properties:
 *               title:
 *                 type: string
 *                 example: "Оновлена назва завдання"
 *               description:
 *                 type: string
 *                 example: "Оновлений опис"
 *               priority:
 *                 type: string
 *                 enum: [high, medium, low]
 *                 example: "high"
 *               date:
 *                 type: string
 *                 format: date
 *                 example: "2025-02-15"
 *     responses:
 *       200:
 *         description: Завдання успішно оновлено
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 message:
 *                   type: string
 *                   example: "завдання успішно оновлено"
 *                 task:
 *                   type: object
 *                   properties:
 *                     _id:
 *                       type: string
 *                       example: "65b1a3f5e1c8a9c12a123456"
 *                     title:
 *                       type: string
 *                       example: "Оновлена назва завдання"
 *                     description:
 *                       type: string
 *                       example: "Оновлений опис"
 *                     priority:
 *                       type: string
 *                       example: "high"
 *                     date:
 *                       type: string
 *                       example: "2025-02-15"
 *       400:
 *         description: Помилка редагування завдання
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: false
 *                 message:
 *                   type: string
 *                   example: "помилка редагування завдння"
 *                 error:
 *                   type: string
 *                   example: "Validation error"
 *       404:
 *         description: Завдання не знайдено
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: false
 *                 message:
 *                   type: string
 *                   example: "завдання не знайдено"
 */


router.put('/:id', validateObjectId, validateTask, async (req, res) => {
    try {
        const {id} = req.params
        const {title, description, priority, date} = req.body

        const updatedTask = await Task.findByIdAndUpdate(
            id,
            {title, description, priority, date},
            {new: true, runValidators: true}
        )

        if (!updatedTask) {
            return res.status(404).json({
                success: false,
                message: 'завдання не знайдено',
            })
        }

        return res.json({
            success: true,
            message: 'завдання успішно оновлено',
            task: updatedTask
        })
    } catch (err) {
        return res.status(400).json({
            success: false,
            message: 'помилка редагування завдння',
            error: err.message
        })
    }
})


// DELETE /api/tasks/:id - видалити завдання


/**
 * @swagger
 * /api/tasks/{id}:
 *   delete:
 *     summary: Видалити завдання
 *     description: >
 *       Видаляє завдання за його ID.
 *       Використовується валідація MongoDB ObjectId.
 *     tags:
 *       - Tasks
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: MongoDB ObjectId завдання
 *     responses:
 *       200:
 *         description: Завдання успішно видалено
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 message:
 *                   type: string
 *                   example: "Завдання успішно видалено"
 *       404:
 *         description: Завдання не знайдено
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: false
 *                 message:
 *                   type: string
 *                   example: "завдання не знайдено"
 *       500:
 *         description: Помилка сервера
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: false
 *                 message:
 *                   type: string
 *                   example: "помилка видалення завдння"
 *                 error:
 *                   type: string
 *                   example: "Internal Server Error"
 */


router.delete('/:id', validateObjectId, async (req, res) => {
    try {
        const {id} = req.params
        const deletedTask = await Task.findByIdAndDelete(id)

        if (!deletedTask) {
            return res.status(404).json({
                success: false,
                message: 'завдання не знайдено',
            })
        }
        res.json({
            success: true,
            message: 'Завдання успішно видалено'
        })
    } catch (err) {
        return res.status(500).json({
            success: false,
            message: 'помилка видалення завдння',
            error: err.message
        })
    }
})


module.exports = router