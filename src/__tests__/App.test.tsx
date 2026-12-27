import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, act } from '@testing-library/react';
import App from '../App';
import { useJointStore } from '../store/useJointStore';
import { AUTH_STORAGE_KEY } from '../lib/auth';
import { demoTelemetryGenerator } from '../services/demoGenerator';

// Mock matchMedia for jsdom
Object.defineProperty(window, 'matchMedia', {
  writable: true,
  value: vi.fn().mockImplementation(query => ({
    matches: false,
    media: query,
    onchange: null,
    addListener: vi.fn(),
    removeListener: vi.fn(),
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
    dispatchEvent: vi.fn(),
  })),
});

describe('Smart Joint Monitor PWA Shell & Role Login', () => {
  beforeEach(() => {
    window.location.hash = '#/';
    localStorage.removeItem(AUTH_STORAGE_KEY);
    useJointStore.getState().logoutUser('operator');
  });

  it('renders Admin and Operator Login UI before sign-in', async () => {
    render(<App />);
    expect(await screen.findByText(/Smart Joint Monitor/i)).toBeInTheDocument();
    expect(screen.getByRole('tab', { name: /Operator/i })).toBeInTheDocument();
    expect(screen.getByRole('tab', { name: /Administrator/i })).toBeInTheDocument();
    expect(screen.getByLabelText(/Operator ID/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/^Password$/i)).toBeInTheDocument();
  });

  it('shows validation error on invalid credentials', async () => {
    render(<App />);
    fireEvent.change(await screen.findByLabelText(/Operator ID/i), {
      target: { value: 'operator' }
    });
    fireEvent.change(screen.getByLabelText(/^Password$/i), {
      target: { value: 'wrongpass' }
    });
    fireEvent.click(screen.getByRole('button', { name: /Sign In as Operator/i }));

    expect(await screen.findByRole('alert')).toHaveTextContent(/Invalid Operator credentials/i);
  });

  it('allows Operator login and renders Dashboard, JHI gauge, and Mobile Navigation', async () => {
    render(<App />);
    fireEvent.click(await screen.findByRole('button', { name: /Fill Operator/i }));
    fireEvent.click(screen.getByRole('button', { name: /Sign In as Operator/i }));

    const headers = await screen.findAllByText(/Smart Joint Monitor/i);
    expect(headers.length).toBeGreaterThan(0);
    expect(await screen.findByText(/Joint Health Index \(JHI\)/i)).toBeInTheDocument();
    expect(await screen.findByLabelText(/Mobile Navigation/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Baseline \(Admin\)/i })).toBeDisabled();
  });

  it('allows Administrator login with full baseline permissions and supports sign-out', async () => {
    render(<App />);
    fireEvent.click(await screen.findByRole('tab', { name: /Administrator/i }));
    fireEvent.click(screen.getByRole('button', { name: /Fill Admin/i }));
    fireEvent.click(screen.getByRole('button', { name: /Sign In as Administrator/i }));

    expect(await screen.findByText(/Joint Health Index \(JHI\)/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Snapshot Baseline/i })).toBeEnabled();

    fireEvent.click(screen.getByRole('button', { name: /^Sign out$/i }));
    expect(await screen.findByRole('button', { name: /Sign In as Administrator/i })).toBeInTheDocument();
  });

  it('shows Substation Busbar Diagram with fault indication and Admin diagram editor', async () => {
    render(<App />);
    fireEvent.click(await screen.findByRole('tab', { name: /Administrator/i }));
    fireEvent.click(screen.getByRole('button', { name: /Fill Admin/i }));
    fireEvent.click(screen.getByRole('button', { name: /Sign In as Administrator/i }));

    fireEvent.click(await screen.findByRole('link', { name: /Open Busbar Diagram/i }));
    expect(await screen.findByText(/Substation Busbar Connection & Live Fault Map/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Add Substation/i })).toBeEnabled();
    expect(screen.getByRole('button', { name: /Edit Busbar Diagram/i })).toBeEnabled();

    // Stop background demo tick before injecting deterministic fault packet
    await demoTelemetryGenerator.disconnect();
    await act(async () => {
      await useJointStore.getState().ingestPacket({
        timestamp: Date.now(),
        vDrop_mV: 22.0,
        current_A: 280.0,
        force_N: 4200,
        tempJoint_C: 88.0,
        tempAmbient_C: 30.0
      });
    });

    expect((await screen.findAllByText(/FLT_OVERLOAD/i)).length).toBeGreaterThan(0);
    expect((await screen.findAllByText(/FLT_LOOSENING/i)).length).toBeGreaterThan(0);

    // Open Add Substation modal and create a new substation diagram
    fireEvent.click(screen.getByRole('button', { name: /Add Substation/i }));
    fireEvent.change(screen.getByPlaceholderText(/Substation Delta/i), {
      target: { value: 'Substation Delta Test' }
    });
    fireEvent.change(screen.getByPlaceholderText(/SS-11KV-04/i), {
      target: { value: 'SS-TEST-04' }
    });
    fireEvent.click(screen.getByRole('button', { name: /Create & Edit Diagram/i }));

    expect(await screen.findByText(/DIAGRAM BUILDER MODE/i)).toBeInTheDocument();
    expect(screen.getAllByText(/Substation Delta Test/i).length).toBeGreaterThan(0);
  });
});
