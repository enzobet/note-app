import { describe, it, expect, vi } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import { StorageSettings } from '@/components/settings/StorageSettings'

describe('StorageSettings Component', () => {
  it('should render storage backend selector', () => {
    render(<StorageSettings />)
    
    expect(screen.getByText(/storage backend/i)).toBeInTheDocument()
    expect(screen.getByRole('combobox')).toBeInTheDocument()
  })

  it('should show available storage backends', () => {
    render(<StorageSettings />)
    
    const select = screen.getByRole('combobox')
    fireEvent.click(select)

    expect(screen.getByText(/local filesystem/i)).toBeInTheDocument()
    expect(screen.getByText(/git repository/i)).toBeInTheDocument()
    expect(screen.getByText(/google drive/i)).toBeInTheDocument()
  })

  it('should render configuration form for selected backend', async () => {
    const { rerender } = render(<StorageSettings selectedBackend="local" />)
    
    expect(screen.getByText(/directory/i)).toBeInTheDocument()

    rerender(<StorageSettings selectedBackend="git" />)
    expect(screen.getByText(/repository path/i)).toBeInTheDocument()

    rerender(<StorageSettings selectedBackend="google-drive" />)
    expect(screen.getByText(/authenticate/i)).toBeInTheDocument()
  })

  it('should call onBackendChange when selection changes', () => {
    const onBackendChange = vi.fn()
    render(<StorageSettings onBackendChange={onBackendChange} />)

    const select = screen.getByRole('combobox')
    fireEvent.change(select, { target: { value: 'git' } })

    expect(onBackendChange).toHaveBeenCalledWith('git')
  })

  it('should validate configuration before saving', async () => {
    const onSave = vi.fn()
    render(<StorageSettings selectedBackend="local" onSave={onSave} />)

    const saveButton = screen.getByRole('button', { name: /save/i })
    fireEvent.click(saveButton)

    // Should not save with invalid/empty config
    expect(onSave).not.toHaveBeenCalled()
  })

  it('should display error messages for invalid configuration', () => {
    render(<StorageSettings selectedBackend="local" config={{ directory: '' }} />)

    const saveButton = screen.getByRole('button', { name: /save/i })
    fireEvent.click(saveButton)

    expect(screen.getByText(/required/i)).toBeInTheDocument()
  })
})
