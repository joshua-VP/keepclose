// Shared schema setting: API responses use "id" and hide internal fields.
export const jsonOptions = {
  transform(doc, json) {
    json.id = String(json._id);
    delete json._id;
    delete json.__v;
    delete json.userId;
    return json;
  },
};
