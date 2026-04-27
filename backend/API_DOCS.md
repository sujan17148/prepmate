# API Documentation

## General Structure

All API responses follow a standard structure:

### Success Response
```json
{
  "message": "string",
  "data": {
    // response payload
  }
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
**Headers**:  
`Authorization: Bearer <accessToken>`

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

**Request**:  
_No body required_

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

### 1. Analyse Resume Skill Gap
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
    "feedback": [
      "string"
    ],
    "nextSteps": [
      "string"
    ]
  }
}
```

---

### 2. Get Last Resume Analysis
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
    "feedback": [
      "string"
    ],
    "nextSteps": [
      "string"
    ]
  }
}
```

---

## Interview APIs (Authentication Required)

### 1. Fetch User Resumes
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

### 2. Schedule Interview
**POST** `/interview/schedule`  
_Protected route_  
_Accepts file, resumeId, or job description_

**Request (FormData)**:
```json
{
  "role": "string",
  "difficultyLevel": "string",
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
    "summarySnapshot": "string",
    "role": "string",
    "difficultyLevel": "string"
  }
}
```

---

### 3. Get Interview Questions
**GET** `/questions/:interviewId`  
_Protected route_

**Response**:
```json
{
  "message": "Questions fetched successfully",
  "data": {
    "interview": {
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
      "overallScore": number | null
    },
    "questions": [
      {
        "id": "string",
        "interviewId": "string",
        "questionText": "string",
        "questionOrder": number
      }
    ]
  }
}
```

---

### 4. Save Answer
**POST** `/answers/save`  
_Protected route_

**Request**:
```json
{
  "interviewId": "string",
  "questionId": "string",
  "questionOrder": number,
  "answer": "string"
}
```

**Response**:
```json
{
  "message": "Answer saved successfully",
  "data": {
    "id": "string",
    "status": "in_progress | completed | abandoned",
    "answerCount": number
  }
}
```

---

### 5. Start Interview
**PATCH** `/interview/:id/start`  
_Protected route_

**Response**:
```json
{
  "message": "Interview started",
  "data": {
    "id": "string",
    "status": "in_progress",
    "answerCount": number
  }
}
```

---

### 6. End Interview
**PATCH** `/interview/:id/end`  
_Protected route_

**Response**:
```json
{
  "message": "Interview completed | abandoned",
  "data": {
    "id": "string",
    "status": "completed | abandoned",
    "answerCount": number
  }
}
```

---

### 7. Resume Interview
**PATCH** `/interview/:id/resume`  
_Protected route_

**Response**:
```json
{
  "message": "Interview resumed successfully",
  "data": {
    "id": "string",
    "status": "in_progress",
    "answerCount": number
  }
}
```

---

### 8. Retake Interview
**PATCH** `/interview/:id/retake`  
_Protected route_

**Response**:
```json
{
  "message": "Interview reset successfully",
  "data": {
    "id": "string",
    "status": "in_progress | scheduled",
    "answerCount": number
  }
}
```

---

### 9. Ping Interview (heartbeat)
**POST** `/interview/:id/ping`  
_Protected route_  
_Used for activity tracking_

**Response**:
```json
{
  "message": "Ping successful",
  "data": null
}
```

---

### 10. Delete Interview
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

## Feedback APIs (Authentication Required)

### 1. Get Interview Feedback (Summary Score)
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
      "suggestions": [
        "string"
      ],
      "feedback": [
        "string"
      ],
      "createdAt": "string",
      "updatedAt": "string"
    }
  }
}
```

---

### 2. Get Question-Answer History
**GET** `/interview/:id/qa`  
_Protected route_  
_Works after or during interview_

**Response**:
```json
{
  "message": "Q&A fetched successfully",
  "data": [
    {
      "question": "string",
      "answer": "string"
    }
  ]
}
```

---

### 3. Explain Question (Learn More Feature)
**POST** `/interview/explain`  
_Protected route_  
_AI-based explanation generator_

**Request Body**:
```json
{
  "question": "string",
  "answer": "string",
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
        "overallScore": number | null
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
        "overallScore": number | null
      }
    ]
  }
}
```