# MySurveyBook - Project Structure

## 📁 Architecture Overview

This project follows **Clean Architecture** with a **feature-based modular structure** for maximum scalability and maintainability.

```
MySurveyBook/
├── src/
│   ├── core/                    # Core utilities and configurations
│   │   ├── theme/              # Design system (colors, typography, spacing)
│   │   ├── constants/          # App-wide constants
│   │   ├── storage/            # MMKV storage wrapper
│   │   └── utils/              # Utility functions
│   │
│   ├── domain/                  # Business logic layer
│   │   └── types/              # TypeScript interfaces and types
│   │
│   ├── data/                    # Data access layer
│   │   └── repositories/       # Data repositories (CRUD operations)
│   │
│   ├── features/                # Feature modules
│   │   └── survey/
│   │       ├── screens/        # Screen components
│   │       ├── components/     # Feature-specific components
│   │       ├── store/          # Zustand state management
│   │       ├── types/          # Feature-specific types
│   │       └── utils/          # Feature-specific utilities
│   │
│   ├── navigation/              # Navigation configuration
│   │   ├── RootNavigator.tsx
│   │   └── types.ts
│   │
│   └── components/              # Shared/reusable components
│
├── android/                     # Android native code
├── ios/                        # iOS native code
└── App.tsx                     # Application entry point
```

## 🎨 Design System

### Dark Intelligence Theme
Inspired by modern AI applications like Gemini, featuring:
- **Deep Black-Grey base** (#0F1115)
- **Blue accent** (#4DA3FF) for highlights
- **Card-based UI** with subtle shadows
- **Clean typography** with proper hierarchy
- **Smooth interactions** with scale animations

### Color Palette
```typescript
Primary Background: #0F1115
Card Background: #1A1D24
Elevated Elements: #22252F
Primary Accent: #4DA3FF
Success: #22C55E
Warning: #F59E0B
Error: #EF4444
```

### Typography Scale
- **H1**: 28px, Bold (Screen titles)
- **H2**: 22px, SemiBold (Section headers)
- **H3**: 18px, SemiBold (Card titles)
- **Item Title**: 16px, Medium (List items)
- **Body**: 16px, Regular (Content)
- **Subtitle**: 14px, Regular (Secondary info)
- **Caption**: 12px, Regular (Metadata)

## 🧩 Component Library

### Shared Components
- **Button** - Primary, secondary, and outline variants with glow effects
- **Card** - Container with shadow and border
- **Input** - Form input with label and error states
- **FAB** - Floating Action Button with glow effect
- **SearchBar** - Debounced search input
- **EmptyState** - No data placeholder
- **ChipButton** - Clickable chip for links

## 📱 Screen Flow

```
Home Screen
    ↓ (Tap category)
Organiser List Screen
    ↓ (Tap item)
Organiser Detail Screen

Home Screen
    ↓ (Tap FAB)
Create Category Screen

Organiser List Screen
    ↓ (Tap FAB)
Add Organiser Screen
```

## 💾 Data Storage

### MMKV Keys
- `survey_categories` - Array of all categories
- `survey_items_{categoryId}` - Items for specific category

### Data Models
```typescript
SurveyCategory {
  id: string
  name: string
  createdAt: number
}

SurveyItem {
  id: string
  categoryId: string
  name: string
  contact?: string
  locationName?: string
  locationLink?: string
  profileLink?: string
  price?: string
  note?: string
  images?: string[]
  createdAt: number
}
```

## 🔄 State Management

Using **Zustand** for global state:
- Categories list
- Current category items
- Search query
- CRUD operations

## ✅ Form Validation

Using **React Hook Form + Zod**:
- Type-safe validation schemas
- Real-time error feedback
- Required field enforcement
- URL validation for links

## 🚀 Performance Optimizations

- **FlashList** for efficient list rendering
- **Memoized callbacks** to prevent re-renders
- **MMKV** for fast local storage
- **Lazy loading** of screens
- **Debounced search** for smooth UX

## 📦 Key Dependencies

```json
{
  "react-native-mmkv": "High-performance storage",
  "zustand": "State management",
  "@react-navigation/native": "Navigation",
  "@shopify/flash-list": "Performant lists",
  "react-hook-form": "Form handling",
  "zod": "Schema validation",
  "react-native-reanimated": "Animations",
  "react-native-gesture-handler": "Gestures"
}
```

## 🎯 Best Practices Implemented

✅ TypeScript strict mode
✅ Clean Architecture separation
✅ Feature-based folder structure
✅ Reusable component library
✅ Consistent naming conventions
✅ No deprecated APIs
✅ Type-safe navigation
✅ Proper error handling
✅ Scalable state management
✅ Performance-first approach
