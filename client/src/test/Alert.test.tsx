import React from 'react';
import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { Alert } from '../components/common/Alert';

describe('Alert Component', () => {
  it('renders information alert correctly', () => {
    render(<Alert type="info" title="Information" message="This is an informative note." />);
    expect(screen.getByText('Information')).toBeInTheDocument();
    expect(screen.getByText('This is an informative note.')).toBeInTheDocument();
  });

  it('renders emergency hotline buttons on emergency type', () => {
    render(<Alert type="emergency" title="Urgent Warning" message="Immediate attention required." />);
    expect(screen.getByText('Urgent Warning')).toBeInTheDocument();
    expect(screen.getByText(/Call National Emergency/i)).toBeInTheDocument();
  });
});
