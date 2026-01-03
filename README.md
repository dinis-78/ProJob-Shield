# ProJob Shield

**Professional Contractor Job Management & Proof Documentation Platform**

ProJob Shield is a comprehensive Progressive Web Application (PWA) designed for contractors, homeowners, and project managers to document, manage, and protect their work with timestamped proof entries.

## Features

### Core Functionality
- **Job Management**: Create, track, and manage multiple jobs with detailed information
- **Proof Documentation**: Capture photos, videos, and notes with automatic timestamps and GPS coordinates
- **Client Portal**: Share job progress with clients through secure, shareable links
- **Team Collaboration**: Invite team members and assign jobs with role-based permissions
- **Dispute Resolution**: Built-in dispute management system with evidence tracking

### Technical Features
- **Offline Support**: Full PWA functionality - works without internet connection
- **Background Sync**: Automatically syncs data when connection is restored
- **Push Notifications**: Real-time alerts for job updates, messages, and deadlines
- **Mobile-First Design**: Responsive interface optimized for field use
- **Secure Authentication**: Industry-standard security with Supabase Auth

### Business Features
- **Billing & Invoicing**: Integrated billing portal for subscription management
- **Analytics Dashboard**: Comprehensive reports and business insights
- **AI-Powered Summaries**: Automatic job summary generation
- **Export Options**: Generate PDF reports for legal documentation

## Getting Started

### Prerequisites
- Node.js 18.0.0 or higher
- npm or yarn package manager
- Supabase account (for backend services)

### Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/your-org/projob-shield.git
   cd projob-shield
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Configure environment variables**
   ```bash
   cp .env.example .env
   ```
   Edit `.env` and add your Supabase credentials:
   ```
   VITE_SUPABASE_URL=your-supabase-url
   VITE_SUPABASE_ANON_KEY=your-anon-key
   ```

4. **Start development server**
   ```bash
   npm run dev
   ```

5. **Build for production**
   ```bash
   npm run build
   ```

## Project Structure

```
projob-shield/
├── public/
│   ├── icons/          # PWA icons
│   ├── manifest.json   # PWA manifest
│   └── sw.js           # Service worker
├── src/
│   ├── components/
│   │   ├── chat/       # Real-time messaging
│   │   ├── dashboard/  # Main dashboard views
│   │   ├── landing/    # Marketing pages
│   │   ├── legal/      # Legal pages (Terms, Privacy)
│   │   ├── mobile/     # Mobile-specific components
│   │   ├── modals/     # Modal dialogs
│   │   ├── pwa/        # PWA components
│   │   └── ui/         # Reusable UI components
│   ├── contexts/       # React contexts
│   ├── hooks/          # Custom React hooks
│   ├── lib/            # Utilities and configs
│   ├── pages/          # Route pages
│   └── types/          # TypeScript definitions
└── supabase/
    └── functions/      # Edge functions
```

## Security

### Environment Variables
- **NEVER** commit `.env` files to version control
- Use `.env.example` as a template
- Rotate API keys regularly in production

### Data Protection
- All data is encrypted in transit (HTTPS)
- User authentication via Supabase Auth
- Row-level security (RLS) policies on all tables
- GDPR-compliant data handling

### Reporting Vulnerabilities
If you discover a security vulnerability, please email security@projobshield.com. Do not create public issues for security vulnerabilities.

## Legal

### Terms of Service
By using ProJob Shield, you agree to our [Terms of Service](/terms). Users are solely responsible for:
- Content they upload
- Compliance with local laws
- Accuracy of documentation
- Proper use of the platform

### Privacy Policy
See our [Privacy Policy](/privacy) for information on data collection and usage.

### Disclaimer
ProJob Shield is provided "as is" without warranties. Users assume all responsibility for their use of the platform. See our full [Disclaimer](/disclaimer) for details.

## Support

- **Documentation**: [Help Center](/help)
- **Email**: support@projobshield.com
- **Phone**: 1-800-PRO-SHIELD

## Contributing

This is a proprietary project. Contributions are not accepted at this time.

## License

Copyright © 2024 ProJob Shield. All rights reserved.

This software is proprietary and confidential. Unauthorized copying, distribution, or use is strictly prohibited.

---

**ProJob Shield** - Protect Your Work. Document Everything.
