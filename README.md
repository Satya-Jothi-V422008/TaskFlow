\# TaskFlow – Task Management Application



TaskFlow is a full-stack task management application designed to help users organize tasks, manage projects, and track their productivity through a clean and user-friendly interface.



\## Features



\- \*\*User Authentication:\*\* User registration and login with JWT-based authentication.

\- \*\*Dashboard:\*\* View task and project summaries.

\- \*\*Task Management:\*\* Create, view, update, and delete tasks.

\- \*\*Project Management:\*\* Organize projects and track their progress.

\- \*\*Calendar:\*\* View scheduled tasks and navigate between months.

\- \*\*Profile Settings:\*\* Update account information and change passwords.

\- \*\*Data Security:\*\* User-specific data access and protected API endpoints.

\- \*\*Help Center:\*\* Access frequently asked questions.



\## Technologies Used



\### Frontend

\- HTML5

\- CSS3

\- JavaScript



\### Backend

\- Java 21

\- Spring Boot

\- Spring Data JPA

\- Spring Security

\- JWT Authentication

\- Maven



\### Database

\- MySQL



\## Project Structure



```text

TaskFlow/

├── backend/

│   └── src/

├── frontend/

│   ├── css/

│   ├── js/

│   └── \*.html

├── .gitignore

└── README.md

```



\## Getting Started



\### Prerequisites

\- Java 21

\- MySQL 8+

\- Maven (or the included Maven Wrapper)

\- Visual Studio Code

\- Live Server extension for VS Code



\### Database Setup



Create a MySQL database:



```sql

CREATE DATABASE taskflow\_db;

```



\### Backend Setup



1\. Open the `backend` folder in your terminal.

2\. Configure the required environment variables:



```powershell

$env:DB\_PASSWORD="your\_mysql\_password"

$env:JWT\_SECRET="your\_base64\_encoded\_secret"

```



3\. Start the Spring Boot application:



```powershell

.\\mvnw.cmd spring-boot:run

```



The backend runs at:



`http://localhost:8080`



\### Frontend Setup



1\. Open the `frontend` folder in VS Code.

2\. Open `login.html` using the Live Server extension.

3\. Use the application in your browser.



\## Purpose



This project was developed to gain practical experience in full-stack application development, REST API integration, authentication, database operations, and frontend development.



\## Author



\*\*Satya Jothi V\*\*



B.Tech – Information Technology  

VSB Engineering College, Karur



