import React from 'react';
import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import { SymptomCheckerPage } from '../pages/SymptomCheckerPage';
import { AuthProvider } from '../context/AuthContext';

const renderChecker = () =>
  render(
    <AuthProvider>
      <BrowserRouter>
        <SymptomCheckerPage />
      </BrowserRouter>
    </AuthProvider>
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
    // Step 1 -> Step 2
    fireEvent.click(screen.getByRole('button', { name: /Proceed to Symptom Selection/i }));
    // Try Step 2 -> Step 3
    fireEvent.click(screen.getByRole('button', { name: /Specify Severity & Duration/i }));
    expect(screen.getByText(/Please select at least one symptom to proceed/i)).toBeInTheDocument();
  });
});
