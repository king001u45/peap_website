/**
 * Where to send the user after login / register, based on role from the API.
 */
export function getPostLoginPath(user) {
  if (!user) return '/login'
  if (user.is_superuser) return '/admin/'
  switch (user.role) {
    case 'admin':
    case 'manager':
    case 'technician':
    case 'customer':
    default:
      return '/dashboard'
  }
}
