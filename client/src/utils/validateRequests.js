export default function validateFormData(schema, formData) {
  console.log({ schema, formData });
  return schema.safeParse(formData);
}
