# Users Registration API
# Remote Server IP - 65.0.56.222

Endpoint: `POST /api/users`

Payload (JSON):

{
  "name": "Abhijit",
  "email": "mail@abhijitxdev.in",
  "password": "Abhijit@123",
  "mobile": "8336094498"
}

Validation rules:
- All fields mandatory (if any field missing returns HTTP 501)
- Email must be unique
- Password minimum 6 characters
- Mobile must be exactly 10 digits

Setup:

1. Install dependencies

```bash
npm install
```

2. Provide `MONGO_URI` environment variable, otherwise defaults to `mongodb://127.0.0.1:27017/task8db`

3. Start server

```bash
npm start
```

Sample curl:

```bash
curl -X POST http://localhost:3000/api/users \
  -H "Content-Type: application/json" \
  -d '{"name":"Abhijit","email":"mail@abhijitxdev.in","password":"Abhijit@123","mobile":"8336094498"}'
```
