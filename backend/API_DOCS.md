# API Documentation

## General Structure

All API responses follow a standard structure:

### Success Response
```json
{
  "message": "string",
  "data": {}
}
```

### Paginated Responses
```json
{
  "message": "string",
  "data": {
    "count": number,
    "hasNext": boolean,
    "hasPrevious": boolean,
    "results": []
  }
}
```

### Error Response
```json
{
  "message": "string",
  "error": "string",
  "statusCode": number
}
```

---

## Authentication

- **No authentication required** for `Register` and `Login` APIs.
- **JWT access token required** for all other routes.
- Token is passed in the `Authorization` header as:  
  `Authorization: Bearer <accessToken>`
- **Refresh token** is stored in HTTP-only cookies.

---

## Authentication APIs

### 1. Register User
**POST** `/auth/register`  
_Public route_

**Request Body**:
```json
{
  "firstName": "string",
  "lastName": "string",
  "email": "string",
  "password": "string"
}
```

**Response**:
```json
{
  "message": "User registered successfully",
  "data": {
    "id": "string",
    "email": "string",
    "firstName": "string",
    "lastName": "string",
    "avatarUrl": null,
    "avatarPublicId": null,
    "role": "USER"
  }
}
```

---

### 2. Login User
**POST** `/auth/login`  
_Public route_

**Request Body**:
```json
{
  "email": "string",
  "password": "string"
}
```

**Response**:
```json
{
  "message": "Login successful",
  "data": {
    "accessToken": "string"
  }
}
```

**Side Effects**: Sets `refreshToken` in HTTP-only cookie.

---

### 3. Get Current User
**GET** `/auth/me`  
_Protected route_

**Response**:
```json
{
  "message": "User fetched successfully",
  "data": {
    "id": "string",
    "email": "string",
    "firstName": "string",
    "lastName": "string",
    "avatarUrl": "string | null",
    "avatarPublicId": "string | null",
    "role": "USER | ADMIN"
  }
}
```

---

### 4. Refresh Access Token
**POST** `/auth/token/refresh`  
_Uses refresh token cookie_

**Response**:
```json
{
  "message": "Token refreshed successfully",
  "data": {
    "accessToken": "string"
  }
}
```

---

### 5. Logout User
**POST** `/auth/logout`  
_Protected (refresh token required via cookie)_

**Response**:
```json
{
  "message": "Logged out successfully",
  "data": null
}
```

**Side Effects**: Clears refresh token cookie.

---

### 6. Upload / Update Profile Image
**PUT** `/auth/profile`  
_Protected route_  
**Request (FormData)**:  
`profile: File`, `oldAvatarPublicId: string`

**Response**:
```json
{
  "message": "Profile updated successfully",
  "data": {
    "id": "string",
    "email": "string",
    "firstName": "string",
    "lastName": "string",
    "avatarUrl": "string",
    "avatarPublicId": "string",
    "role": "USER | ADMIN"
  }
}
```

---

### 7. Change Password
**PATCH** `/auth/change-password`  
_Protected route_

**Request Body**:
```json
{
  "email": "string",
  "oldPassword": "string",
  "newPassword": "string"
}
```

**Response**:
```json
{
  "message": "Password updated successfully",
  "data": {
    "id": "string",
    "email": "string",
    "firstName": "string",
    "lastName": "string",
    "avatarUrl": "string",
    "avatarPublicId": "string",
    "role": "USER | ADMIN"
  }
}
```

---

### 8. Update Profile Info
**PATCH** `/auth/change-profile`  
_Protected route_

**Request Body**:
```json
{
  "firstName": "string",
  "lastName": "string"
}
```

**Response**:
```json
{
  "message": "Profile updated successfully",
  "data": {
    "id": "string",
    "email": "string",
    "firstName": "string",
    "lastName": "string",
    "avatarUrl": "string",
    "avatarPublicId": "string",
    "role": "USER | ADMIN"
  }
}
```

---

## Resume APIs (Authentication Required)

### 1. List Resumes
**GET** `/resume`  
_Protected route_

**Response**:
```json
{
  "message": "Resumes fetched successfully",
  "data": [
    {
      "id": "string",
      "userId": "string",
      "originalName": "string",
      "size": number,
      "summary": "string"
    }
  ]
}
```

---

### 2. Upload Resume
**POST** `/resume/upload`  
_Protected route_  
**Request (FormData)**:  
`resume: File`

**Response**:
```json
{
  "message": "Resume uploaded successfully",
  "data": {
    "id": "string",
    "userId": "string",
    "originalName": "string",
    "size": number,
    "summary": "string"
  }
}
```

---

### 3. Analyse Resume Skill Gap
**POST** `/resume/analysis`  
_Protected route_  
_Supports file upload or existing resume_

**Request (FormData)**:
```json
{
  "resumeId": "string",
  "resume": "File",
  "jobDescription": "string"
}
```

**Response**:
```json
{
  "message": "Resume analysis completed successfully",
  "data": {
    "primaryRole": "string",
    "totalExperienceYears": number,
    "overallMatch": number,
    "coverageScore": number,
    "jaccardScore": number,
    "matchingKeywords": [
      {
        "keyword": "string",
        "strength": "strong | partial | weak"
      }
    ],
    "missingKeywords": [
      {
        "keyword": "string",
        "priority": "required | preferred"
      }
    ],
    "feedback": ["string"],
    "nextSteps": ["string"]
  }
}
```

---

### 4. Get Last Resume Analysis
**GET** `/resume/last-analysis`  
_Protected route_

**Response**:
```json
{
  "message": "Last resume analysis fetched successfully",
  "data": {
    "primaryRole": "string",
    "totalExperienceYears": number,
    "overallMatch": number,
    "coverageScore": number,
    "jaccardScore": number,
    "matchingKeywords": [
      {
        "keyword": "string",
        "strength": "strong | partial | weak"
      }
    ],
    "missingKeywords": [
      {
        "keyword": "string",
        "priority": "required | preferred"
      }
    ],
    "feedback": ["string"],
    "nextSteps": ["string"]
  }
}
```

---

## Interview APIs (Authentication Required)

### 1. Schedule Interview
**POST** `/interview/schedule`  
_Protected route_  
_Rate limited: 1 new interview per day_  
_Accepts file upload, resumeId, or job description_

**Request (FormData)**:
```json
{
  "role": "string",
  "difficultyLevel": "easy | medium | hard",
  "questionCount": number,
  "resumeId": "string",
  "resume": "File",
  "jobDescription": "string"
}
```

**Response**:
```json
{
  "message": "Interview scheduled successfully",
  "data": {
    "id": "string",
    "userId": "string",
    "role": "string",
    "difficultyLevel": "easy | medium | hard",
    "status": "scheduled",
    "questionStatus": "pending | generating | ready | failed",
    "answerCount": number,
    "questionCount": number,
    "startedAt": null,
    "finishedAt": null
  }
}
```

---

### 2. Get Interview Details
**GET** `/interview/:id`  
_Protected route_

**Response**:
```json
{
  "message": "Interview fetched successfully",
  "data": {
    "id": "string",
    "userId": "string",
    "role": "string",
    "difficultyLevel": "easy | medium | hard",
    "status": "scheduled | in_progress | abandoned | completed",
    "questionStatus": "ready | generating | pending | failed",
    "answerCount": number,
    "questionCount": number,
    "startedAt": "string | null",
    "finishedAt": "string | null",
    "overallScore": "number | null"
  }
}
```

---

### 3. Get Interview Feedback
**GET** `/interview/:id/feedback`  
_Protected route_  
_Available after interview completion_

**Response**:
```json
{
  "message": "Feedback fetched successfully",
  "data": {


    "interview": {
      "role": "string",
      "difficultyLevel": "string",
      "status": "completed | abandoned",
      "finishedAt": "string",
      "scoreStatus": "pending | processing | generated | failed"
    },
    "scores": {
      "id": "string",
      "interviewId": "string",
      "relevanceScore": number,
      "clarityScore": number,
      "completenessScore": number,
      "overallScore": number,
      "suggestions": ["string"],
      "feedback": ["string"],
      "createdAt": "string",
      "updatedAt": "string"
    }

    
  }
}
```

---

### 4. Get Question-Answer History
**GET** `/interview/:id/qa`  
_Protected route_  
_Available after or during interview_

**Response**:
```json
{
  "message": "Q&A fetched successfully",
  "data": [
    {
      "questionText": "string",
      "answerText": "string"
    }
  ]
}
```

---

### 5. Explain Question
**POST** `/interview/explain`  
_Protected route_  
_AI-based explanation generator_

**Request Body**:
```json
{
  "questionText": "string",
  "answerText": "string",
  "role": "string",
  "difficultyLevel": "string"
}
```

**Response**:
```json
{
  "message": "Explanation generated successfully",
  "data": {
    "explanation": "string"
  }
}
```

---

### 6. Delete Interview
**DELETE** `/interview/:id`  
_Protected route_

**Response**:
```json
{
  "message": "Interview deleted successfully",
  "data": null
}
```

---

## Interview Dashboard and Lists (Authentication Required)

### 1. Get Interview Dashboard
**GET** `/interview/dashboard`  
_Protected route_

**Response**:
```json
{
  "message": "Summary fetched successfully",
  "data": {
    "stats": {
      "total": number,
      "completed": number,
      "abandoned": number,
      "averageScore": number
    },
    "recentInterviews": [
      {
        "id": "string",
        "userId": "string",
        "role": "string",
        "difficultyLevel": "easy | medium | hard",
        "status": "scheduled | in_progress | abandoned | completed",
        "questionStatus": "ready | generating | pending | failed",
        "answerCount": number,
        "questionCount": number,
        "startedAt": "string | null",
        "finishedAt": "string | null",
        "overallScore": "number | null"
      }
    ]
  }
}
```

---

### 2. List Interviews (Paginated)
**GET** `/interview`  
_Protected route_

**Query Parameters**:  
`search?`, `status?`, `difficultyLevel?`, `page?`

**Response**:
```json
{
  "message": "Interviews fetched successfully",
  "data": {
    "count": number,
    "hasNext": boolean,
    "hasPrevious": boolean,
    "results": [
      {
        "id": "string",
        "userId": "string",
        "role": "string",
        "difficultyLevel": "easy | medium | hard",
        "status": "scheduled | in_progress | abandoned | completed",
        "questionStatus": "ready | generating | pending | failed",
        "answerCount": number,
        "questionCount": number,
        "startedAt": "string | null",
        "finishedAt": "string | null",
        "overallScore": "number | null"
      }
    ]
  }
}
```

---

## Socket Events (Authentication Required)

All socket events require a valid JWT passed via `socket.auth.token` on connection.

### Connection
```
URL: wss://<base_url>
Auth: { token: "<accessToken>" }
```

---

### Client → Server Events

#### `interview:join`
Start a new scheduled interview.
```json
{ "interviewId": "string" }
```

#### `interview:resume`
Resume an abandoned or in-progress interview.
```json
{ "interviewId": "string" }
```

#### `interview:retake`
Retake a completed or abandoned interview. Clears previous answers and score.
```json
{ "interviewId": "string" }
```

#### `interview:reply`
Send recorded audio answer to the server.
```json
{
  "interviewId": "string",
  "questionId": "string",
  "blob": "Buffer (binary audio/webm)"
}
```

#### `interview:leave`
Leave interview mid-session. Marks interview as abandoned.
```json
{ "interviewId": "string" }
```

---

### Server → Client Events

#### `interview:speak`
Server sends next question as audio.
```json
{
  "interviewId": "string",
  "questionId": "string",
  "questionOrder": number,
  "answerCount": number,
  "blob": "ArrayBuffer (audio/wav)"
}
```

#### `interview:complete`
Server signals interview is finished. Includes closing audio.
```json
{
  "interviewId": "string",
  "audioUrl": "string"
}
```

#### `interview:error`
Server signals an error during the interview session.
```json
{
  "success": false,
  "message": "string"
}
```
