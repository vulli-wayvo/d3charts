# Enterprise Framework - Developer Guide

## Creating Pages and Data Sources

This document outlines the standard process for extending the Enterprise Framework with new pages and data sources.

## Table of Contents

1. [Understanding the Architecture](#understanding-the-architecture)
2. [Data Layer Implementation](#data-layer-implementation)
3. [Creating UI Components](#creating-ui-components)
4. [Navigation Integration](#navigation-integration)
5. [Best Practices](#best-practices)
6. [Troubleshooting](#troubleshooting)

---

## Understanding the Architecture

The Enterprise Framework follows a layered architecture:

- **Data Layer**: TypeScript interfaces, DataSource definitions, database schemas
- **API Layer**: Next.js API routes that interact with data sources
- **UI Layer**: React components, pages, and forms
- **Navigation Layer**: Sidebar configuration for application navigation

Before starting development, familiarize yourself with existing components:

- Review `/src/lib/server/ds/defs` for data source examples
- Examine `/src/app/admin/config` for page structure examples
- Study the SmartSearch implementation in existing screens

---

## Data Layer Implementation

### Step 1: Define the Data Model

1. **Create TypeScript Interface**

   - Location: `/src/lib/common/types/[EntityName].ts`
   - Define properties with appropriate TypeScript types
   - Include standard fields: id, createdAt, updatedAt, updatedBy, createdBy etc.

2. **Create Database Migration**
   - Location: `/migrations/[YYYYMMDD]_[entity_name].sql`
   - Follow PostgreSQL naming conventions (snake_case for column names)
   - Include appropriate indexes and constraints

### Step 2: Define the DataSource

1. **Create DataSource Definition**

   - Location: `/src/lib/server/ds/defs/[entityName].ts`
   - Extend the DataSource type with your entity interface
   - Map each entity property to a database column
   - Define attribute characteristics (primary key, required, etc.)

2. **Register the DataSource**
   - Add your DataSource to `/src/lib/server/ds/defs/index.ts`
   - Export it within the DataSources object

### Example DataSource Structure

```typescript
// Structure only - DO NOT COPY DIRECTLY
export const EntityDataSource: DataSource<Entity> = {
  ...DefaultDataSource,
  id: 'EntityName',
  tableName: 'table_name',
  attributes: [
    {
      ...DefaultAttribute,
      code: 'id',
      name: 'ID',
      type: 'Text',
      column: 'id',
      primary: true,
    },
    // Additional attributes...
  ],
  access: [
    // Access control rules...
  ],
};
```

---

## Creating UI Components

### Step 1: Create the List Page

1. **Page Component Structure**

   - Create `/src/app/[module]/[section]/[entity]/page.tsx`
   - Create a client component for the actual view
   - Implement the SmartSearch pattern for filtering

2. **List View Implementation**
   - Use PageLayout for consistent structure
   - Implement SmartSearch with appropriate columns
   - Create a table component for data display
   - Include actions for create, edit, delete operations

### Step 2: Create Detail/Edit Page

1. **Page Component Structure**

   - Create `/src/app/[module]/[section]/[entity]/[id]/page.tsx`
   - Implement a detail component that handles both create and edit modes

2. **Form Implementation**
   - Use store
   - Implement appropriate field types based on data model
   - Handle server communication through the data source API
   - Include proper loading states and error handling

### Common UI Patterns

- Use `useStoreFilters` to persist filter state between navigation
- Follow the established form validation patterns
- Use toast notifications for operation feedback
- Implement proper loading states for async operations

---

## Navigation Integration

1. **Locate the Appropriate Module**

   - Find the relevant module section in `/src/components/app-sidebar.tsx`

2. **Add Navigation Entry**

   - Add a new page entry to the appropriate pageGroup
   - Include proper access control via the roles array

3. **Navigation Structure**

```javascript
{
  title: 'Your Page Title',
  url: '/your-url-path',
  roles: ['admin', 'other-roles'],
}
```

---

## Best Practices

### DataSource Implementation

- Follow naming conventions consistently
- Include comprehensive type definitions
- Use required attribute flag for mandatory fields
- Implement appropriate data validation
- Consider access control from the beginning

### UI Implementation

- Maintain separation of concerns
- Keep page components simple, defer logic to custom hooks
- Reuse existing UI components
- Follow established patterns for form validation
- Implement proper error handling
- Use consistent loading indicators

### Performance Considerations

- Implement appropriate pagination for large data sets
- Use selective field fetching when appropriate
- Consider caching strategies for frequently accessed data
- Optimize form submissions for larger data structures

---

## Troubleshooting

### Common DataSource Issues

- **Type errors in DataSource definition**

  - Ensure attribute types match TypeScript interface properties
  - Verify that required attributes are properly marked

- **Database connection issues**
  - Check column name mappings match database schema
  - Verify that migrations were applied correctly

### UI Development Issues

- **SmartSearch not filtering correctly**

  - Verify column definitions match DataSource attributes
  - Check filter conversion in the API call

- **Form validation errors**
  - Ensure you use the appropriate data model
  - Check that form default values are properly initialized

---

By following these guidelines, you'll be able to use and extend the Enterprise Framework in a consistent and maintainable way. Reference existing implementations when in doubt, and leverage the framework's built-in utilities for common patterns.

For detailed examples, refer to the existing implementations, which demonstrates all these patterns in a production-ready way.
