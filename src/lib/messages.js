// Combines message lists without duplicates, oldest first (ids are sequential).
export function mergeMessages(current, incoming) {
    const byId = new Map([...current, ...incoming].map((m) => [m.id, m]))
    return [...byId.values()].sort((a, b) => a.id - b.id)
}
