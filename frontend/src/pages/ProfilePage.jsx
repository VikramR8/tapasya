import { useMemo, useRef, useState } from "react"
import { motion } from "framer-motion"
import { Camera, Shield, Trash2 } from "lucide-react"
import { removeAvatar, updateProfile, uploadAvatar } from "@/api/tapasyaApi"
import { Button } from "@/components/ui/button"
import { Card, Input, Textarea } from "@/components/ui/primitives"
import { useAuth } from "@/context/AuthContext"
import { useToast } from "@/context/ToastContext"

const EASE = [0.22, 1, 0.36, 1]

export function ProfilePage() {
  const { user, updateUser } = useAuth()
  const { pushToast } = useToast()
  const fileInputRef = useRef(null)

  const [form, setForm] = useState({
    fullName: user?.fullName || "",
    bio: user?.bio || "",
    college: user?.college || "",
    location: user?.location || "",
    skills: user?.skills || "",
    githubUrl: user?.githubUrl || "",
    linkedinUrl: user?.linkedinUrl || "",
  })
  const [saving, setSaving] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [error, setError] = useState("")
  const [fieldErrors, setFieldErrors] = useState({})

  const initials = (user?.fullName || user?.username || "U")
    .split(/\s+/)
    .map((p) => p[0])
    .join("")
    .slice(0, 2)
    .toUpperCase()

  const previewSkills = useMemo(
    () =>
      form.skills
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean)
        .filter((s, i, arr) => arr.indexOf(s) === i),
    [form.skills]
  )

  const updateField = (key, value) => {
    setForm((prev) => ({ ...prev, [key]: value }))
    if (fieldErrors[key]) {
      setFieldErrors((prev) => ({ ...prev, [key]: undefined }))
    }
  }

  const handleSaveProfile = async (e) => {
    e.preventDefault()
    setSaving(true)
    setError("")
    setFieldErrors({})
    try {
      const updated = await updateProfile(form)
      updateUser(updated)
      pushToast("Profile updated")
    } catch (err) {
      setError(err.message)
      if (err.fieldErrors) setFieldErrors(err.fieldErrors)
    } finally {
      setSaving(false)
    }
  }

  const handleFileChange = async (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    setUploading(true)
    setError("")
    try {
      const updated = await uploadAvatar(file)
      updateUser(updated)
      pushToast("Profile picture uploaded")
    } catch (err) {
      setError(err.message)
    } finally {
      setUploading(false)
      if (fileInputRef.current) fileInputRef.current.value = ""
    }
  }

  const handleRemoveAvatar = async () => {
    setUploading(true)
    setError("")
    try {
      const updated = await removeAvatar()
      updateUser(updated)
      pushToast("Profile picture removed")
    } catch (err) {
      setError(err.message)
    } finally {
      setUploading(false)
    }
  }

  const joined = user?.createdAt
    ? new Date(user.createdAt).toLocaleDateString(undefined, {
        month: "long",
        day: "numeric",
        year: "numeric",
      })
    : "—"

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.24, ease: EASE }}
      >
        <h1 className="font-heading text-2xl font-semibold tracking-tight text-foreground sm:text-[26px]">
          Profile Settings
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Update the photo, bio, college, skills, and links shown on your Dashboard profile card.
        </p>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.24, delay: 0.05, ease: EASE }}
      >
        <Card className="p-6">
          <div className="flex flex-wrap items-center gap-6">
            {user?.profileImageUrl ? (
              <img
                src={user.profileImageUrl}
                alt={user.username}
                className="size-24 rounded-2xl object-cover ring-1 ring-border"
              />
            ) : (
              <div className="flex size-24 items-center justify-center rounded-2xl border border-primary/20 bg-primary-soft font-heading text-2xl font-semibold text-primary">
                {initials}
              </div>
            )}

            <div className="flex-1 space-y-2">
              <div>
                <h2 className="font-heading text-base font-semibold text-foreground">
                  {user?.fullName || user?.username}
                </h2>
                <p className="text-xs text-muted-foreground">
                  @{user?.username} · {user?.email}
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2 pt-1">
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/jpeg,image/png,image/webp,image/gif"
                  onChange={handleFileChange}
                  className="hidden"
                />
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={uploading}
                  onClick={() => fileInputRef.current?.click()}
                >
                  <Camera className="size-3.5" />
                  {uploading ? "Uploading..." : "Upload Picture"}
                </Button>
                {user?.profileImageUrl && (
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    disabled={uploading}
                    onClick={handleRemoveAvatar}
                    className="text-destructive hover:bg-destructive/10 hover:text-destructive"
                  >
                    <Trash2 className="size-3.5" />
                    Remove
                  </Button>
                )}
              </div>
              <p className="text-[11px] text-muted-foreground">
                JPEG, PNG, WEBP, or GIF up to 5 MB.
              </p>
            </div>
          </div>
        </Card>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.24, delay: 0.1, ease: EASE }}
      >
        <Card className="p-6">
          <form onSubmit={handleSaveProfile} className="space-y-5">
            <div className="space-y-1.5">
              <label htmlFor="profile-fullname" className="text-xs font-medium text-muted-foreground">
                Full Name
              </label>
              <Input
                id="profile-fullname"
                value={form.fullName}
                onChange={(e) => updateField("fullName", e.target.value)}
                placeholder="Your display name"
                maxLength={100}
              />
              {fieldErrors.fullName && (
                <p className="text-xs text-destructive">{fieldErrors.fullName}</p>
              )}
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-xs">
                <label htmlFor="profile-bio" className="font-medium text-muted-foreground">
                  About / What You Do
                </label>
                <span className="text-[11px] text-muted-foreground tabular-nums">
                  {form.bio.length}/280
                </span>
              </div>
              <Textarea
                id="profile-bio"
                value={form.bio}
                onChange={(e) => updateField("bio", e.target.value)}
                placeholder="e.g. Software engineering student focusing on DSA and backend development."
                maxLength={280}
                className="min-h-20"
              />
              {fieldErrors.bio && (
                <p className="text-xs text-destructive">{fieldErrors.bio}</p>
              )}
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <label htmlFor="profile-college" className="text-xs font-medium text-muted-foreground">
                  College / University
                </label>
                <Input
                  id="profile-college"
                  value={form.college}
                  onChange={(e) => updateField("college", e.target.value)}
                  placeholder="e.g. State University"
                  maxLength={140}
                />
                {fieldErrors.college && (
                  <p className="text-xs text-destructive">{fieldErrors.college}</p>
                )}
              </div>
              <div className="space-y-1.5">
                <label htmlFor="profile-location" className="text-xs font-medium text-muted-foreground">
                  Location
                </label>
                <Input
                  id="profile-location"
                  value={form.location}
                  onChange={(e) => updateField("location", e.target.value)}
                  placeholder="e.g. City, Country"
                  maxLength={100}
                />
                {fieldErrors.location && (
                  <p className="text-xs text-destructive">{fieldErrors.location}</p>
                )}
              </div>
            </div>

            <div className="space-y-2">
              <label htmlFor="profile-skills" className="text-xs font-medium text-muted-foreground">
                Skills (comma-separated)
              </label>
              <Input
                id="profile-skills"
                value={form.skills}
                onChange={(e) => updateField("skills", e.target.value)}
                placeholder="e.g. Java, Python, C++, SQL, React"
                maxLength={400}
              />
              {previewSkills.length > 0 && (
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {previewSkills.map((skill) => (
                    <span
                      key={skill}
                      className="rounded-md border border-border bg-muted/60 px-2 py-0.5 text-[11px] font-medium text-foreground"
                    >
                      {skill}
                    </span>
                  ))}
                </div>
              )}
              {fieldErrors.skills && (
                <p className="text-xs text-destructive">{fieldErrors.skills}</p>
              )}
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <label htmlFor="profile-github" className="text-xs font-medium text-muted-foreground">
                  GitHub URL (optional)
                </label>
                <Input
                  id="profile-github"
                  type="url"
                  value={form.githubUrl}
                  onChange={(e) => updateField("githubUrl", e.target.value)}
                  placeholder="https://github.com/username"
                  maxLength={255}
                />
                {fieldErrors.githubUrl && (
                  <p className="text-xs text-destructive">{fieldErrors.githubUrl}</p>
                )}
              </div>
              <div className="space-y-1.5">
                <label htmlFor="profile-linkedin" className="text-xs font-medium text-muted-foreground">
                  LinkedIn URL (optional)
                </label>
                <Input
                  id="profile-linkedin"
                  type="url"
                  value={form.linkedinUrl}
                  onChange={(e) => updateField("linkedinUrl", e.target.value)}
                  placeholder="https://linkedin.com/in/username"
                  maxLength={255}
                />
                {fieldErrors.linkedinUrl && (
                  <p className="text-xs text-destructive">{fieldErrors.linkedinUrl}</p>
                )}
              </div>
            </div>

            <div className="grid gap-4 border-t border-border pt-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-muted-foreground">Username</label>
                <Input value={user?.username || ""} disabled />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-muted-foreground">Email</label>
                <Input value={user?.email || ""} disabled />
              </div>
            </div>

            {error && (
              <div className="rounded-lg border border-destructive/30 bg-destructive/10 px-3 py-2 text-xs font-medium text-destructive">
                {error}
              </div>
            )}

            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border pt-4">
              <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                <Shield className="size-3.5 text-primary" />
                Member since {joined}
              </div>
              <Button type="submit" disabled={saving}>
                {saving ? "Saving..." : "Save Changes"}
              </Button>
            </div>
          </form>
        </Card>
      </motion.div>
    </div>
  )
}
