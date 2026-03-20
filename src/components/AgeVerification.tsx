import { useState } from 'react'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'

interface AgeVerificationProps {
  onVerified: () => void
}

export function AgeVerification({ onVerified }: AgeVerificationProps) {
  const [birthdate, setBirthdate] = useState('')
  const [error, setError] = useState('')

  const handleVerify = () => {
    if (!birthdate) {
      setError('Veuillez entrer votre date de naissance')
      return
    }

    const birth = new Date(birthdate)
    const today = new Date()
    let age = today.getFullYear() - birth.getFullYear()
    const monthDiff = today.getMonth() - birth.getMonth()
    
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birth.getDate())) {
      age--
    }

    if (age < 18) {
      window.location.href = 'https://github.com'
      return
    }

    onVerified()
  }

  return (
    <Dialog open={true}>
      <DialogContent className="sm:max-w-md" onInteractOutside={(e) => e.preventDefault()}>
        <DialogHeader>
          <DialogTitle className="text-2xl">Vérification d'âge</DialogTitle>
          <DialogDescription>
            La Bonne Pioche propose des produits alcoolisés. Vous devez avoir 18 ans ou plus pour accéder à ce site.
          </DialogDescription>
        </DialogHeader>
        <div className="grid gap-4 py-4">
          <div className="grid gap-2">
            <Label htmlFor="birthdate">Date de naissance</Label>
            <Input
              id="birthdate"
              type="date"
              value={birthdate}
              onChange={(e) => {
                setBirthdate(e.target.value)
                setError('')
              }}
              max={new Date().toISOString().split('T')[0]}
            />
            {error && <p className="text-sm text-destructive">{error}</p>}
          </div>
        </div>
        <DialogFooter>
          <Button onClick={handleVerify} className="w-full">
            Vérifier mon âge
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
