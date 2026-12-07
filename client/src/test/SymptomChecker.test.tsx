import React from 'react';
import { describe, it, expect } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import { SymptomCheckerPage } from '../pages/SymptomCheckerPage';
import { AuthProvider } from '../context/AuthContext';
import { LanguageProvider } from '../context/LanguageContext';

const renderChecker = () =>
  render(
    <LanguageProvider>
      <AuthProvider>
        <BrowserRouter>
          <SymptomCheckerPage />
        </BrowserRouter>
      </AuthProvider>
    </LanguageProvider>
  );

describe('SymptomChecker Workflow', () => {
  it('renders Step 1 profile questionnaire initially', () => {
    renderChecker();
    expect(screen.getByText(/Step 1: Patient Profile & Health Context/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/Age \(in years\)/i)).toBeInTheDocument();
  });

  it('navigates to Step 2 when proceeding with valid age', () => {
    renderChecker();
    const nextButton = screen.getByRole('button', { name: /Proceed to Symptom Selection/i });
    fireEvent.click(nextButton);
    expect(screen.getByText(/Step 2: What symptoms are you experiencing\?/i)).toBeInTheDocument();
  });

  it('displays validation error if attempting to proceed from Step 2 with no symptoms', () => {
    renderChecker();
    fireEvent.click(screen.getByRole('button', { name: /Proceed to Symptom Selection/i }));
    fireEvent.click(screen.getByRole('button', { name: /Specify Severity & Duration/i }));
    expect(screen.getByText(/Please select at least one symptom to proceed/i)).toBeInTheDocument();
  });
});
