import { size, mineCount } from './const.js'

export function createField() {
    return Array.from({ length: size * size }, () => ({
        mine: false,
        open: false,
        flag: false,
        count: 0
    }))
}

function neighbors(index) {
    const row = Math.floor(index / size)
    const col = index % size
    const result = []

    for (let y = row - 1; y <= row + 1; y++) {
        for (let x = col - 1; x <= col + 1; x++) {
            if (x < 0 || y < 0 || x >= size || y >= size) continue
            const next = y * size + x
            if (next !== index) result.push(next)
        }
    }
    return result
}

export function placeMines(field, first) {
    const safe = [first, ...neighbors(first)]
    const available = field.map((cell, i) => i).filter(i => !safe.includes(i))

    for (let i = 0; i < mineCount; i++) {
        const random = Math.floor(Math.random() * available.length)
        const [index] = available.splice(random, 1)
        field[index].mine = true
        for (const next of neighbors(index)) {
            field[next].count++
        }
    }
}

export function openCell(field, index) {
    const cell = field[index]
    if (cell.open || cell.flag) return
    cell.open = true
    if (!cell.mine && cell.count === 0) {
        for (const next of neighbors(index)) {
            openCell(field, next)
        }
    }
}
