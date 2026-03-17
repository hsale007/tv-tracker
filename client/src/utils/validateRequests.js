export default function validateFormData(schema, formData) {
  return schema.safeParse(formData);
}
