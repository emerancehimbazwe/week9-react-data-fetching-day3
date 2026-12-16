
export const productKeys = {
  all: ["products"],

  lists: () => [...productKeys.all, "list"],

  list: (filters) => [
    ...productKeys.lists(),
    filters,
  ],

  details: () => [...productKeys.all, "detail"],

  detail: (id) => [
    ...productKeys.details(),
    id,
  ],

  related: (category) => [
    ...productKeys.all,
    "related",
    category,
  ],
}

export const categoryKeys = {
  all: ["categories"],
}
