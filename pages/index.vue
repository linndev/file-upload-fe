<template>
  <v-container>
    <v-row justify="center">
      <v-col cols="12" md="8" lg="6">
        <v-card class="pa-6 mb-6">
          <v-card-title class="text-h4 mb-4">
            File Upload
          </v-card-title>

          <v-card-text>
            <!-- Drag and Drop Zone -->
            <div
              class="drop-zone"
              :class="{ 'drag-over': isDragOver, 'uploading': uploading }"
              @drop="handleDrop"
              @dragover.prevent="handleDragOver"
              @dragenter.prevent="handleDragEnter"
              @dragleave.prevent="handleDragLeave"
            >
              <div class="drop-zone-content">
                <v-icon
                  size="64"
                  :color="isDragOver ? 'primary' : 'grey'"
                  class="mb-4"
                >
                  {{ isDragOver ? 'mdi-cloud-upload' : 'mdi-cloud-upload-outline' }}
                </v-icon>
                <h3 class="mb-2">
                  {{ isDragOver ? 'Drop files here' : 'Drag & Drop files here' }}
                </h3>
                <p class="text--secondary mb-4">
                  or click to browse
                </p>
                <v-file-input
                  ref="fileInput"
                  v-model="files"
                  label="Select files"
                  multiple
                  prepend-icon="mdi-folder-open"
                  show-size
                  counter
                  accept="*/*"
                  hide-details
                  class="file-input-hidden"
                  @change="onFileChange"
                />
                <v-btn
                  color="primary"
                  outlined
                  class="mt-2"
                  @click.stop="triggerFileInput"
                >
                  Browse Files
                </v-btn>
              </div>

              <!-- Upload Progress Bar -->
              <v-progress-linear
                v-if="uploading"
                :value="uploadProgress"
                color="primary"
                height="8"
                class="drop-zone-progress"
              >
                <template v-slot:default="{ value }">
                  <strong class="white--text">{{ Math.ceil(value) }}%</strong>
                </template>
              </v-progress-linear>
            </div>

            <!-- Selected Files Summary -->
            <v-alert
              v-if="selectedFiles.length > 0"
              type="info"
              outlined
              class="mt-4"
            >
              <strong>{{ selectedFiles.length }}</strong> file(s) selected
              <span v-if="totalSelectedSize > 0">
                • Total size: {{ formatFileSize(totalSelectedSize) }}
              </span>
            </v-alert>

            <!-- Selected Files List -->
            <v-list v-if="selectedFiles.length > 0" class="mt-4">
              <v-subheader>
                Selected Files ({{ selectedFiles.length }})
              </v-subheader>
              <v-list-item
                v-for="(file, index) in selectedFiles"
                :key="index"
              >
                <v-list-item-content>
                  <v-list-item-title>{{ file.name }}</v-list-item-title>
                  <v-list-item-subtitle>
                    {{ formatFileSize(file.size) }}
                  </v-list-item-subtitle>
                </v-list-item-content>
                <v-list-item-action>
                  <v-btn
                    icon
                    small
                    @click="removeFile(index)"
                  >
                    <v-icon>mdi-close</v-icon>
                  </v-btn>
                </v-list-item-action>
              </v-list-item>
            </v-list>


            <!-- Upload Status Messages -->
            <v-alert
              v-if="uploadSuccess"
              type="success"
              dismissible
              class="mt-4"
              @input="uploadSuccess = false"
            >
              {{ uploadedFileCount > 1 
                ? `${uploadedFileCount} files uploaded successfully!` 
                : 'File uploaded successfully!' }}
            </v-alert>

            <v-alert
              v-if="uploadError"
              type="error"
              dismissible
              class="mt-4"
              @input="uploadError = false"
            >
              {{ uploadError }}
            </v-alert>
          </v-card-text>

          <v-card-actions>
            <v-checkbox
              v-model="autoUpload"
              label="Auto-upload on drop/select"
              hide-details
              dense
              class="mr-4"
            />
            <v-spacer />
            <v-btn
              color="grey"
              text
              :disabled="uploading"
              @click="clearFiles"
            >
              Clear
            </v-btn>
            <v-btn
              color="primary"
              :disabled="selectedFiles.length === 0 || uploading"
              :loading="uploading"
              @click="uploadFiles"
            >
              {{ uploading ? `Uploading... ${uploadProgress}%` : 'Upload' }}
            </v-btn>
          </v-card-actions>
        </v-card>

        <!-- Uploaded Files List -->
        <v-card class="pa-6">
          <v-card-title class="d-flex justify-space-between align-center">
            <span class="text-h5">Uploaded Files</span>
            <v-btn
              icon
              @click="fetchUploadedFiles"
              :loading="loadingFiles"
            >
              <v-icon>mdi-refresh</v-icon>
            </v-btn>
          </v-card-title>

          <v-card-text>
            <v-progress-circular
              v-if="loadingFiles && uploadedFiles.length === 0"
              indeterminate
              color="primary"
              class="d-flex justify-center my-4"
            />

            <v-alert
              v-if="filesError"
              type="error"
              dismissible
              class="mb-4"
              @input="filesError = null"
            >
              {{ filesError }}
            </v-alert>

            <v-list v-if="uploadedFiles.length > 0">
              <v-list-item
                v-for="(file, index) in uploadedFiles"
                :key="index"
              >
                <v-list-item-avatar>
                  <v-icon>mdi-file</v-icon>
                </v-list-item-avatar>
                <v-list-item-content>
                  <v-list-item-title>{{ file.name || file.filename || `File ${index + 1}` }}</v-list-item-title>
                  <v-list-item-subtitle>
                    <span v-if="file.size">{{ formatFileSize(file.size) }}</span>
                    <span v-if="file.uploadedAt"> • Uploaded: {{ formatDate(file.uploadedAt) }}</span>
                  </v-list-item-subtitle>
                </v-list-item-content>
              </v-list-item>
            </v-list>

            <v-alert
              v-else-if="!loadingFiles"
              type="info"
              outlined
            >
              No files uploaded yet.
            </v-alert>
          </v-card-text>
        </v-card>
      </v-col>
    </v-row>
  </v-container>
</template>

<script>
export default {
  name: 'FileUploadPage',
  data() {
    return {
      files: [],
      selectedFiles: [],
      uploading: false,
      uploadProgress: 0,
      uploadSuccess: false,
      uploadError: null,
      uploadedFiles: [],
      loadingFiles: false,
      filesError: null,
      uploadedFileCount: 0,
      isDragOver: false,
      autoUpload: true
    }
  },
  mounted() {
    this.fetchUploadedFiles()
  },
  computed: {
    totalSelectedSize() {
      return this.selectedFiles.reduce((total, file) => {
        return total + (file.size || 0)
      }, 0)
    }
  },
  methods: {
    onFileChange(files) {
      if (files && files.length > 0) {
        // Convert FileList to Array
        const fileArray = Array.isArray(files) ? files : Array.from(files)
        this.selectedFiles = [...this.selectedFiles, ...fileArray]
        
        // Auto-upload if enabled
        if (this.autoUpload) {
          this.$nextTick(() => {
            this.uploadFiles()
          })
        }
      }
    },
    handleDragEnter(e) {
      e.preventDefault()
      this.isDragOver = true
    },
    handleDragOver(e) {
      e.preventDefault()
      this.isDragOver = true
    },
    handleDragLeave(e) {
      e.preventDefault()
      // Only set to false if we're leaving the drop zone itself
      if (!e.currentTarget.contains(e.relatedTarget)) {
        this.isDragOver = false
      }
    },
    handleDrop(e) {
      e.preventDefault()
      this.isDragOver = false

      const droppedFiles = e.dataTransfer.files
      if (droppedFiles && droppedFiles.length > 0) {
        // Convert FileList to Array
        const fileArray = Array.from(droppedFiles)
        this.selectedFiles = [...this.selectedFiles, ...fileArray]
        
        // Auto-upload if enabled
        if (this.autoUpload) {
          this.$nextTick(() => {
            this.uploadFiles()
          })
        }
      }
    },
    triggerFileInput() {
      // Access the native input element from Vuetify's file input
      const input = this.$refs.fileInput.$el.querySelector('input[type="file"]')
      if (input) {
        input.click()
      }
    },
    removeFile(index) {
      this.selectedFiles.splice(index, 1)
    },
    clearFiles() {
      this.files = []
      this.selectedFiles = []
      this.uploadError = null
      this.uploadSuccess = false
    },
    formatFileSize(bytes) {
      if (bytes === 0) return '0 Bytes'
      const k = 1024
      const sizes = ['Bytes', 'KB', 'MB', 'GB']
      const i = Math.floor(Math.log(bytes) / Math.log(k))
      return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i]
    },
    uploadFiles() {
      if (this.selectedFiles.length === 0) {
        return
      }

      this.uploading = true
      this.uploadProgress = 0
      this.uploadError = null
      this.uploadSuccess = false

      // Create FormData
      const formData = new FormData()
      this.selectedFiles.forEach((file) => {
        formData.append('files', file)
      })

      // Replace this URL with your actual upload endpoint
      const xhr = new XMLHttpRequest()

      // Track upload progress
      xhr.upload.addEventListener('progress', (e) => {
        if (e.lengthComputable) {
          const percentCompleted = Math.round(
            (e.loaded * 100) / e.total
          )
          this.uploadProgress = percentCompleted
        }
      })

      // Handle response
      xhr.addEventListener('load', () => {
        if (xhr.status >= 200 && xhr.status < 300) {
          this.uploadProgress = 100
          this.uploadedFileCount = this.selectedFiles.length
          this.uploadSuccess = true
          this.selectedFiles = []
          this.files = []
          // Refresh the uploaded files list
          this.fetchUploadedFiles()
          setTimeout(() => {
            this.uploadProgress = 0
            this.uploadedFileCount = 0
          }, 2000)
        } else {
          this.uploadError = 'Upload failed. Please try again.'
          this.uploadProgress = 0
        }
        this.uploading = false
      })

      xhr.addEventListener('error', () => {
        this.uploadError = 'Upload failed. Please try again.'
        this.uploadProgress = 0
        this.uploading = false
      })

      xhr.open('POST', 'http://localhost:5000/api/file-upload')
      xhr.send(formData)
    },
    async fetchUploadedFiles() {
      this.loadingFiles = true
      this.filesError = null

      try {
        const response = await fetch('http://localhost:5000/api/file-upload', {
          method: 'GET',
          headers: {
            'Content-Type': 'application/json'
          }
        })

        if (!response.ok) {
          throw new Error(`Failed to fetch files: ${response.statusText}`)
        }

        const data = await response.json()
        // Handle different response formats
        this.uploadedFiles = Array.isArray(data) ? data : (data.files || data.data || [])
      } catch (error) {
        this.filesError = error.message || 'Failed to load uploaded files'
        console.error('Error fetching files:', error)
      } finally {
        this.loadingFiles = false
      }
    },
    formatDate(dateString) {
      if (!dateString) return ''
      const date = new Date(dateString)
      return date.toLocaleString()
    }
  }
}
</script>

<style scoped>
.v-card {
  box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
}

.drop-zone {
  border: 2px dashed #ccc;
  border-radius: 8px;
  padding: 48px 24px;
  text-align: center;
  background-color: #fafafa;
  transition: all 0.3s ease;
  position: relative;
  min-height: 200px;
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
}

.drop-zone:hover {
  border-color: #1976D2;
  background-color: #f5f5f5;
}

.drop-zone.drag-over {
  border-color: #1976D2;
  background-color: #e3f2fd;
  border-width: 3px;
  transform: scale(1.02);
}

.drop-zone.uploading {
  border-color: #1976D2;
  background-color: #e3f2fd;
  pointer-events: none;
}

.drop-zone-content {
  width: 100%;
  z-index: 1;
}

.file-input-hidden {
  position: absolute;
  width: 0;
  height: 0;
  opacity: 0;
  overflow: hidden;
  pointer-events: none;
}

.drop-zone-progress {
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
  border-radius: 0 0 6px 6px;
  z-index: 2;
}
</style>

