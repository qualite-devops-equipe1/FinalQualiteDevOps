// Outils pour tester un contrôleur Express sans serveur ni base de données

export const makeReq = (overrides: Record<string, unknown> = {}) =>
  ({
    user: { id: "u1" },
    params: { id: "x1" },
    body: {},
    ...overrides,
  }) as never

export const makeRes = () => ({ json: jest.fn() }) as never

export const sentJson = (res: unknown) => (res as { json: jest.Mock }).json

// Vérifie que le contrôleur a transmis une HttpError au middleware d'erreurs
export const expectNextHttpError = (
  next: jest.Mock,
  statusCode: number,
  error: { message: string },
) => {
  expect(next).toHaveBeenCalledTimes(1)
  expect(next).toHaveBeenCalledWith(
    expect.objectContaining({ statusCode, message: error.message }),
  )
}