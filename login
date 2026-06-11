curl -X POST http://localhost:5000/api/secondchance/auth/login ^
  -H "Content-Type: application/json" ^
  -d "{\"email\":\"jane@example.com\",\"password\":\"Password123!\"}"

Output:
{
  "message": "Login successful.",
  "user": {
    "_id": "665f22222222222222222222",
    "name": "Jane Doe",
    "email": "jane@example.com"
  },
  "token": "eyJhbGciOiJIUzI1NiIs..."
}
