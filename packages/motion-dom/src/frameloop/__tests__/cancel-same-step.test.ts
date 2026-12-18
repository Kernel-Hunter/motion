import { createRenderBatcher } from "../batcher"

/**
 * A callback cancelled by an earlier callback in the same step mustn't run
 * later in that step.
 */
describe("cancelling a callback queued later in the same step", () => {
    let queue: Function[]
    let batcher: ReturnType<typeof createRenderBatcher>

    beforeEach(() => {
        queue = []
        batcher = createRenderBatcher((callback) => queue.push(callback), true)
    })

    const tick = () => queue.splice(0).forEach((callback) => callback())

    it("doesn't run a callback cancelled earlier in the same step", () => {
        const callback = jest.fn()

        batcher.schedule.update(() => batcher.cancel(callback))
        batcher.schedule.update(callback)
        tick()

        expect(callback).not.toHaveBeenCalled()
    })

    it("doesn't run a keepAlive callback cancelled earlier in the same step", () => {
        const callback = jest.fn()

        batcher.schedule.update(() => batcher.cancel(callback))
        batcher.schedule.update(callback, true)
        tick()
        tick()

        expect(callback).not.toHaveBeenCalled()
    })

    it("still runs other callbacks queued after the cancelled one", () => {
        const cancelled = jest.fn()
        const other = jest.fn()

        batcher.schedule.update(() => batcher.cancel(cancelled))
        batcher.schedule.update(cancelled)
        batcher.schedule.update(other)
        tick()

        expect(other).toHaveBeenCalledTimes(1)
    })
})
