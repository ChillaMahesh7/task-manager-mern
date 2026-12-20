// Turns an Axios error into a readable message
export default function getErrorMessage(err) {
  const data = err?.response?.data;
  if (data?.errors?.length) return data.errors.join('. ');
  if (data?.message) return data.message;
  if (err?.request && !err?.response) return 'Cannot reach the server. Please try again.';
  return err?.message || 'Something went wrong';
}
