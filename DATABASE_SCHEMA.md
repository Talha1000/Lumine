# Lumine — Database Schema & Data Models

## Relational Entity Model (ERD)

```mermaid
erDiagram
    USERS ||--o{ WORKSPACES : owns
    USERS ||--o{ WORKSPACE_MEMBERS : belongs_to
    WORKSPACES ||--o{ WORKSPACE_MEMBERS : contains
    WORKSPACES ||--o{ PROJECTS : organizes
    PROJECTS ||--o{ DOCUMENTS : contains
    PROJECTS ||--o{ AI_TASKS : executes
    PROJECTS ||--o{ ASSET_FILES : stores
    USERS ||--o{ USER_SUBSCRIPTIONS : subscribes
    SUBSCRIPTION_PLANS ||--o{ USER_SUBSCRIPTIONS : defines
    USERS ||--o{ USAGE_RECORDS : consumes
    USERS ||--o{ AUDIT_LOGS : triggers

    USERS {
        uuid id PK
        string email UK
        string hashed_password
        string full_name
        string role
        string preferred_language
        string preferred_theme
        datetime created_at
    }

    WORKSPACES {
        uuid id PK
        string name
        string slug UK
        uuid owner_id FK
        datetime created_at
    }

    PROJECTS {
        uuid id PK
        uuid workspace_id FK
        string name
        string description
        string category
        json metadata
        datetime created_at
    }

    DOCUMENTS {
        uuid id PK
        uuid project_id FK
        string title
        string doc_type
        text content_markdown
        json structured_content
        datetime created_at
        datetime updated_at
    }

    ASSET_FILES {
        uuid id PK
        uuid project_id FK
        string file_name
        string file_type
        integer file_size
        string file_path
        string mime_type
        datetime created_at
    }

    AI_TASKS {
        uuid id PK
        uuid project_id FK
        uuid user_id FK
        string task_type
        string status
        json input_payload
        json output_result
        integer prompt_tokens
        integer completion_tokens
        float execution_time_seconds
        datetime created_at
    }

    SUBSCRIPTION_PLANS {
        string id PK
        string name
        float monthly_price_usd
        integer monthly_credits
        integer max_projects
        integer max_file_size_mb
        json feature_flags
    }

    USER_SUBSCRIPTIONS {
        uuid id PK
        uuid user_id FK
        string plan_id FK
        string status
        datetime current_period_start
        datetime current_period_end
        boolean cancel_at_period_end
    }

    USAGE_RECORDS {
        uuid id PK
        uuid user_id FK
        string action_type
        integer credits_consumed
        datetime timestamp
    }
```
