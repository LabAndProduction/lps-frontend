// The answer, or undefined when the request fails or takes longer than `ms`: for data a page can
// do without, so a slow or stopped API does not hold the page up.
export function inTime<T>(request: Promise<T>, ms = 4000): Promise<T | undefined> {
    let timer: ReturnType<typeof setTimeout>;
    const late = new Promise<undefined>((resolve) => {
        timer = setTimeout(() => resolve(undefined), ms);
    });
    return Promise.race([request.catch(() => undefined), late]).finally(() => clearTimeout(timer));
}
