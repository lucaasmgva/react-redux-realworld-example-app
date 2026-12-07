import React, { useEffect } from 'react';
import { auditAccessibility } from '../lib/accessibility';

interface AccessibilityAuditProps {
  children?: React.ReactNode;
}

const AccessibilityAudit: React.FC<AccessibilityAuditProps> = ({ children }) => {
  useEffect(() => {
    void auditAccessibility();
  }, []);

  return children ?? null;
};

export default AccessibilityAudit;