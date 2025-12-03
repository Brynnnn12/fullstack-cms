{
"auth": {
"login": {
"email": "admin@example.com",
"password": "password123"
}
},
"users": {
"create": {
"email": "john.doe@example.com",
"password": "password123",
"fullName": "John Doe",
"phoneNumber": "+628123456789",
"department": "IT",
"position": "Software Engineer",
"address": "Jl. Sudirman No. 123",
"role": "STAFF"
},
"update": {
"fullName": "John Doe Updated",
"department": "HR",
"position": "HR Manager"
}
},
"assets": {
"create": {
"name": "Laptop Dell XPS 13",
"code": "LPT-001",
"price": 15000000,
"status": "AVAILABLE"
},
"update": {
"name": "Laptop Dell XPS 13 Updated",
"price": 16000000,
"status": "MAINTENANCE"
}
},
"loans": {
"create": {
"assetId": 1,
"borrowDate": "2024-01-15",
"dueDate": "2024-01-30",
"notes": "Untuk project development"
},
"update": {
"status": "RETURNED",
"returnDate": "2024-01-25",
"notes": "Dikembalikan dalam kondisi baik"
}
},
"fines": {
"create": {
"loanId": 1,
"type": "LOSS",
"amount": 500000,
"description": "Laptop hilang saat peminjaman"
},
"update": {
"amount": 600000,
"description": "Laptop hilang + casing rusak"
},
"pay": {
"paymentMethod": "CASH",
"notes": "Dibayar tunai di kasir"
},
"waive": {
"reason": "Karyawan baru, diberikan toleransi"
}
}
}
