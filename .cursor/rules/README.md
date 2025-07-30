# Cursor Rules for Museeum Video Call Platform

## 📖 Overview

This directory contains comprehensive Cursor Rules designed to guide AI development for the Museeum video call platform. These rules incorporate lessons learned from development mistakes, domain-specific knowledge, and best practices for React TypeScript applications.

## 🎯 Rule Categories

### **1. Error Prevention & Troubleshooting**
- **File**: `error-prevention.mdc`
- **Purpose**: Prevent common development mistakes based on actual errors encountered
- **Key Focus**: Path aliases, CSS nesting, missing exports, configuration conflicts
- **Application**: Always applied to prevent recurring issues

### **2. Domain Knowledge & Business Logic**
- **File**: `museeum-domain-knowledge.mdc`
- **Purpose**: Comprehensive understanding of the video call platform business
- **Key Focus**: User types, workflows, monetization, technical architecture
- **Application**: Always applied to ensure business alignment

### **3. Configuration Management**
- **File**: `configuration-management.mdc`
- **Purpose**: Robust project setup and configuration validation
- **Key Focus**: Vite, TypeScript, PostCSS, dependency management
- **Application**: Applied to configuration files

## 🔍 Error Analysis Summary

### **Critical Mistakes Identified**

#### **1. Path Alias Configuration Errors**
```typescript
// ❌ Problem: TypeScript config without Vite config
// tsconfig.app.json has paths but vite.config.ts missing resolve.alias

// ✅ Solution: Dual configuration required
// Both TypeScript and Vite must have matching alias definitions
```

#### **2. CSS Nesting & PostCSS Conflicts**
```javascript
// ❌ Problem: Plugin conflicts and wrong order
// Using @tailwindcss/vite + PostCSS simultaneously
// Wrong plugin order in PostCSS configuration

// ✅ Solution: Choose one method, correct plugin order
// PostCSS method with proper plugin sequence
```

#### **3. Missing File Exports**
```typescript
// ❌ Problem: Import before creation, missing default exports
// Creating files without proper export structure

// ✅ Solution: File creation checklist
// Always include default export in React components
```

## 🛠️ Rule Application Strategy

### **Always Applied Rules**
- Error Prevention (`error-prevention.mdc`)
- Domain Knowledge (`museeum-domain-knowledge.mdc`)

### **Context-Specific Rules**
- Configuration Management (`.config.*`, `tsconfig*.json`, `package.json`)

## 🎯 Prompt Engineering Techniques Used

### **1. Role-Based Prompting**
```markdown
## ROLE
You are a Senior Frontend Developer with expertise in preventing common development errors...
```

### **2. Clear Must Do / Never Do Sections**
```markdown
#### ✅ **MUST DO**: Dual Configuration Required
#### ❌ **NEVER DO**: Configure path aliases in only one place
```

### **3. Context-Aware Instructions**
- Specific to React TypeScript projects
- Tailored to Vite + TailwindCSS setup
- Focused on video call platform domain

### **4. Progressive Enhancement**
- Basic error prevention → Advanced troubleshooting
- Simple configurations → Complex optimizations
- Individual fixes → Systematic approaches

## 📋 Quick Reference

### **When Path Aliases Fail**
1. Check both `vite.config.ts` and `tsconfig.app.json`
2. Ensure exact path matching
3. Restart TypeScript server and dev server
4. Clear Vite cache

### **When CSS Nesting Errors Occur**
1. Verify `postcss-nesting` installation
2. Check plugin order in `postcss.config.js`
3. Remove conflicting Vite plugins
4. Restart development server

### **When Import Errors Happen**
1. Verify file exists with default export
2. Check no circular dependencies
3. Test import in isolation
4. Validate path alias resolution

## 🚀 Best Practices for Rule Usage

### **For Developers**
- Read relevant rules before starting new features
- Reference error prevention guide when troubleshooting
- Use configuration templates for new projects
- Follow domain knowledge for business alignment

### **For AI Assistants**
- Apply always-active rules to every response
- Reference specific rules based on file context
- Use troubleshooting guides for error resolution
- Maintain consistency with established patterns

## 🔄 Rule Maintenance

### **When to Update Rules**
- New error patterns discovered
- Business requirements change
- Technology stack updates
- Best practices evolve

### **How to Update Rules**
1. Analyze new issues or requirements
2. Update relevant rule files
3. Test changes in development
4. Document changes in this README

## 🎯 Success Metrics

These rules aim to achieve:
- **90% reduction** in configuration errors
- **Faster onboarding** for new developers
- **Consistent code quality** across the project
- **Business-aligned development** decisions
- **Proactive error prevention** vs reactive fixing

## 💡 Contributing

When adding new rules:
1. Follow the established markdown format
2. Include proper frontmatter metadata
3. Use clear role definitions
4. Provide specific examples
5. Update this README accordingly 