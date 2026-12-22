import { size, mineCount } from './const.js'
import { createField, placeMines, openCell } from './field.js'

const board = document.querySelector('.game-field')
const status = document.querySelector('[role="status"]')
const mines = document.querySelector('#mines')
const restart = document.querySelector('#restart')
const bomb = document.querySelector('h1 .bomb')
const buttons = []
let field
let started
let finished
let cursor = 0

function select(index) {
    buttons[cursor].tabIndex = -1
    cursor = index
    buttons[cursor].tabIndex = 0
}

function draw() {
    const flags = field.filter(cell => cell.flag).length
    mines.textContent = mineCount - flags
    mines.setAttribute('aria-label', 'Осталось флажков: ' + (mineCount - flags))

    field.forEach((cell, i) => {
        const button = buttons[i]
        button.className = 'cell'
        button.replaceChildren()
        let label = 'Закрыто'
        if (finished && cell.mine && !cell.flag) {
            button.classList.add('open', 'mine')
            if (cell.open) button.classList.add('hit')
            button.append(bomb.cloneNode(true))
            label = 'Мина'
        } else if (cell.flag) {
            const flag = document.createElement('i')
            flag.className = 'flag'
            button.append(flag)
            label = 'Флажок'
            if (finished && !cell.mine) button.classList.add('wrong')
        } else if (cell.open) {
            button.classList.add('open', 'number' + cell.count)
            button.textContent = cell.count || ''
            label = 'Мин рядом: ' + cell.count
        }
        const row = Math.floor(i / size) + 1
        button.setAttribute('aria-label', 'Ряд ' + row + ', клетка ' + (i % size + 1) + '. ' + label)
    })
}

function newGame() {
    field = createField()
    started = false
    finished = false
    status.textContent = 'На поле ' + mineCount + ' мин. Нажми на любую клетку!'
    select(0)
    draw()
}

function turn(index, mark) {
    const cell = field[index]
    if (finished || cell.open) return
    if (mark) {
        if (!cell.flag && field.filter(item => item.flag).length >= mineCount) {
            status.textContent = 'Флажки закончились. Сними один с другой клетки.'
            return
        }
        cell.flag = !cell.flag
    } else {
        if (cell.flag) return
        if (!started) {
            placeMines(field, index)
            started = true
        }
        openCell(field, index)
    }

    if (cell.mine && cell.open) {
        status.textContent = 'Бум! Ты попал на мину.'
        finished = true
    } else if (started && field.every(item => item.mine || item.open)) {
        status.textContent = 'Победа! Все безопасные клетки открыты!'
        field.forEach(item => item.flag = item.mine)
        finished = true
    } else if (started) {
        status.textContent = ''
    } else {
        status.textContent = 'На поле ' + mineCount + ' мин. Нажми на любую клетку!'
    }
    draw()
}

board.style.setProperty('--size', size)
for (let i = 0; i < size * size; i++) {
    const button = document.createElement('button')
    button.tabIndex = -1
    button.addEventListener('focus', () => select(i))
    button.addEventListener('click', () => turn(i, false))
    button.addEventListener('contextmenu', event => {
        event.preventDefault()
        select(i)
        turn(i, true)
    })
    buttons.push(button)
    board.append(button)
}

document.addEventListener('keydown', event => {
    if (event.altKey || event.metaKey) return
    const key = event.key
    let next = cursor
    if (key === 'ArrowLeft' && cursor % size > 0) next--
    if (key === 'ArrowRight' && cursor % size < size - 1) next++
    if (key === 'ArrowUp' && cursor >= size) next -= size
    if (key === 'ArrowDown' && cursor < buttons.length - size) next += size

    if (key.startsWith('Arrow')) {
        event.preventDefault()
        buttons[next].focus()
    } else if (key === ' ' || key === 'Enter') {
        if (event.target !== document.body && !board.contains(event.target)) return
        event.preventDefault()
        buttons[cursor].focus()
        if (!event.repeat) turn(cursor, event.ctrlKey)
    }
})

restart.addEventListener('click', () => {
    newGame()
    buttons[0].focus()
})
newGame()
