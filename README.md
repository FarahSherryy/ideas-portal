# Credex Ideas Management System

![Credex Ideas System](./src/assets/image.png)

## Overview

The Credex Ideas Management System is a comprehensive platform designed to collect, track, and manage ideas within an organization. It facilitates innovation by providing a structured approach to idea submission, voting, and implementation tracking.

This application allows users to submit ideas, vote on proposals they support, comment on discussions, and track the status of ideas from initial proposal through implementation. Administrators can review submissions, manage the status of ideas, and provide feedback to users.

## Features

### For All Users
- **Idea Submission**: Submit new ideas with title and detailed description
- **Idea Browsing**: Browse and search all public ideas with multiple filter options
- **Voting**: Support ideas by voting for them
- **Comments**: Engage in discussions by commenting on ideas
- **Pinning**: Mark favorite ideas for quick access
- **Status Tracking**: Follow the progress of ideas through their lifecycle

### For Administrators
- **Idea Management**: Review, approve, or reject new idea submissions
- **Status Updates**: Update the status of ideas (Needs Review, Under Consideration, Planned, In Development, Completed, Won't Implement)
- **Privacy Controls**: Toggle ideas between public and private visibility
- **User Management**: Manage user accounts and permissions
- **Analytics**: View statistics about idea engagement and implementation
- **Export**: Export idea data for reporting purposes

## Technology Stack

- **Frontend**: React with TypeScript
- **State Management**: React Context API
- **Styling**: Tailwind CSS with custom components
- **Icons**: Lucide React icons
- **Charts**: Chart.js for analytics visualizations
- **Storage**: Local storage for demonstration purposes (production version would use a database)

## Installation

### Prerequisites
- Node.js (v14 or higher)
- npm or yarn

### Setup Instructions

1. Clone the repository:
```bash
git clone https://github.com/your-username/credex-ideas-system.git
cd credex-ideas-system
```

2. Install dependencies:
```bash
npm install
# or
yarn install
```

3. Start the development server:
```bash
npm run dev
# or
yarn dev
```

4. Open your browser and navigate to `http://localhost:3000` (or the port shown in your terminal)

## Project Structure

```
/src
  /assets           # Images and static files
  /components       # React components
    /admin          # Admin-specific components
    /auth           # Authentication components
    /dashboard      # Dashboard components
    /ideas          # Idea-related components
    /layout         # Layout components (header, sidebar, etc.)
  /contexts         # React context providers
  /styles           # CSS files
  /types            # TypeScript type definitions
  /utils            # Utility functions
```

## User Authentication

The system includes built-in authentication with two types of users:
- **Regular Users**: Can submit, vote, and comment on ideas
- **Administrators**: Have additional privileges for managing ideas and users

### Demo Accounts
- Admin: email: `example@credex.com`, password: password
- client : email client@example.com  , password: password

## Idea Lifecycle

Ideas in the system follow a defined lifecycle:
1. **Needs Review**: Initial submission state, pending admin review
2. **Under Consideration**: Being evaluated by the organization
3. **Planned**: Approved for implementation
4. **In Development**: Currently being implemented
5. **Completed**: Successfully implemented
6. **Won't Implement**: Not selected for implementation

## Customization

The system can be customized in several ways:
- Edit the color scheme in `tailwind.config.js`
- Modify the idea statuses in the `types/index.ts` file
- Adjust the layout components to match your organization's branding

## Deployment

This application can be deployed to various hosting platforms:

### Build for Production
```bash
npm run build
# or
yarn build
```

This will create a `dist` folder with optimized production build that can be deployed to services like:
- Netlify
- Vercel
- GitHub Pages
- AWS Amplify
- Any static hosting service

## License

[MIT License](LICENSE)

## Contact

For questions, suggestions, or support, please contact:
- Email: your-email@example.com
- GitHub: [Your GitHub Profile](https://github.com/your-username)

---

© 2025 Credex Corporation. All rights reserved.
