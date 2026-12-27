/** Sin tildes, espacios ni signos: "yi sun shin" encuentra a Yi Sun-shin. */
export const plain = (text: string) => text.normalize("NFD").replace(/[^a-zA-Z0-9]/g, "").toLowerCase()
