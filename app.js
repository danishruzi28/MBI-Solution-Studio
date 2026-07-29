// ==========================================
// CLASS 1: Manages Project Selection States
// ==========================================
class ProjectManager {
  constructor(nameInputId, selectId, promptId) {
    this.nameInput = document.getElementById(nameInputId);
    this.selectInput = document.getElementById(selectId);
    this.promptInput = document.getElementById(promptId);

    this.initEvents();
  }

  initEvents() {
    this.nameInput.addEventListener('input', () => {
      if (this.nameInput.value.trim() !== '') {
        this.selectInput.value = '';
      }
    });

    this.selectInput.addEventListener('change', () => {
      if (this.selectInput.value !== '') {
        this.nameInput.value = '';
        const selectedText = this.selectInput.options[this.selectInput.selectedIndex].text;
        this.promptInput.value = `Reopening draft requirements for [${selectedText}]. Application needs to handle actor permissions, MBI service calls, and public verification lookup.`;
      }
    });
  }

  getProjectDetails() {
    const newName = this.nameInput.value.trim();
    const existingId = this.selectInput.value;

    if (!newName && !existingId) {
      throw new Error('Please enter a New Project Name or select an Existing Project draft.');
    }

    return {
      projectId: existingId || `MSS-PROJ-${Math.floor(1000 + Math.random() * 9000)}`,
      projectName: newName || this.selectInput.options[this.selectInput.selectedIndex].text,
      isExistingProject: !!existingId
    };
  }
}

// ==========================================
// CLASS 2: Manages Document Attachments
// ==========================================
class AttachmentManager {
  constructor(cardSelector) {
    this.cards = document.querySelectorAll(cardSelector);
    this.fileState = {};

    this.initEvents();
  }

  initEvents() {
    this.cards.forEach(card => {
      const docId = card.dataset.doc;
      const fileName = card.querySelector('.font-semibold').textContent.replace('📄 ', '');
      
      this.fileState[docId] = { name: fileName, attached: false };

      card.addEventListener('click', () => this.toggleAttachment(card, docId));
    });
  }

  toggleAttachment(card, docId) {
    const isAttached = !this.fileState[docId].attached;
    this.fileState[docId].attached = isAttached;

    const statusElem = card.querySelector('.status');

    if (isAttached) {
      card.classList.add('attached');
      statusElem.textContent = '📎 Attached';
    } else {
      card.classList.remove('attached');
      statusElem.textContent = 'Click to attach';
    }
  }

  getAttachedFiles() {
    return Object.values(this.fileState)
      .filter(file => file.attached)
      .map(file => file.name);
  }
}

// ==========================================
// CLASS 3: Main Controller orchestrating submission
// ==========================================
class IngressController {
  constructor() {
    this.projectMgr = new ProjectManager('projectNameInput', 'existingProjectSelect', 'requirementPrompt');
    this.attachmentMgr = new AttachmentManager('.doc-card');
    this.promptInput = document.getElementById('requirementPrompt');
    this.submitBtn = document.getElementById('submitBtn');
    this.outputContainer = document.getElementById('outputContainer');
    this.jsonOutput = document.getElementById('jsonOutput');

    this.initSubmitEvent();
  }

  initSubmitEvent() {
    this.submitBtn.addEventListener('click', () => this.handleSubmit());
  }

  handleSubmit() {
    try {
      // 1. Get project info from ProjectManager
      const projectData = this.projectMgr.getProjectDetails();

      // 2. Get prompt text
      const promptText = this.promptInput.value.trim();
      if (!promptText) {
        throw new Error('Please enter your application requirement description.');
      }

      // 3. Get attachments from AttachmentManager
      const fileList = this.attachmentMgr.getAttachedFiles();

      // 4. Build Payload
      const payload = {
        ...projectData,
        timestamp: new Date().toISOString(),
        requirements: {
          textPrompt: promptText,
          attachedFiles: fileList
        }
      };

      // 5. Render Output
      this.jsonOutput.textContent = JSON.stringify(payload, null, 2);
      this.outputContainer.classList.remove('hidden');
      this.outputContainer.scrollIntoView({ behavior: 'smooth' });

    } catch (err) {
      alert(err.message);
    }
  }
}

// Instantiate and start the application class when the DOM loads
document.addEventListener('DOMContentLoaded', () => {
  new IngressController();
});