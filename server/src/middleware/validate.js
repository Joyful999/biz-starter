export const validate = (schema, part = 'body') => (req, res, next) => {
  const r = schema.safeParse(req[part])
  if (!r.success) return res.status(422).json({ success: false, error: { message: 'Validation failed', fields: r.error.flatten().fieldErrors } })
  req[part] = r.data; next()
}
