/*
 * Movie Ticket Booking System - Backend (DSA Implementation)
 * Developed by Kirtan - 2nd Year IT, VESIT
 * 
 * Data Structures Used:
 * 1. 2D Array - For seat layout (5x5 matrix)
 * 2. Queue - For waiting list management
 * 
 * Academic Purpose: Demonstrates DSA concepts for Semester 3/4 IT Mini Project
 */

#include <stdio.h>
#include <stdlib.h>
#include <string.h>

#define ROWS 5
#define COLS 5
#define MAX_QUEUE 25

/* 2D Array for Seat Layout */
int seats[ROWS][COLS] = {0}; // 0 = Available, 1 = Booked

/* Queue Structure for Waiting List */
typedef struct {
    char name[50];
    int row;
    int col;
} WaitingPerson;

typedef struct {
    WaitingPerson queue[MAX_QUEUE];
    int front;
    int rear;
    int count;
} Queue;

Queue waitingQueue;

/* Function Prototypes */
void initializeQueue();
int isQueueEmpty();
int isQueueFull();
void enqueue(char name[], int row, int col);
WaitingPerson dequeue();
void displaySeats();
void bookSeat();
void cancelSeat();
void displayQueue();

int main() {
    int choice;
    
    initializeQueue();
    
    printf("\n");
    printf("==============================================\n");
    printf("   🎬 MOVIE TICKET BOOKING SYSTEM (DSA) 🎬   \n");
    printf("==============================================\n");
    printf("   Developed by Kirtan - 2nd Year IT, VESIT  \n");
    printf("==============================================\n\n");
    
    printf("📊 Data Structures Implemented:\n");
    printf("   ✓ 2D Array (5x5) - Seat Layout Management\n");
    printf("   ✓ Queue - Waiting List System\n\n");
    
    while (1) {
        printf("\n──────────────────────────────────────────────\n");
        printf("           MAIN MENU\n");
        printf("──────────────────────────────────────────────\n");
        printf("  1. Display Seats\n");
        printf("  2. Book Seat\n");
        printf("  3. Cancel Seat\n");
        printf("  4. Display Waiting Queue\n");
        printf("  5. Exit\n");
        printf("──────────────────────────────────────────────\n");
        printf("Enter your choice: ");
        scanf("%d", &choice);
        
        switch (choice) {
            case 1:
                displaySeats();
                break;
            case 2:
                bookSeat();
                break;
            case 3:
                cancelSeat();
                break;
            case 4:
                displayQueue();
                break;
            case 5:
                printf("\n✅ Thank you for using the booking system!\n");
                printf("👋 Goodbye!\n\n");
                exit(0);
            default:
                printf("\n❌ Invalid choice! Please try again.\n");
        }
    }
    
    return 0;
}

/* Initialize Queue */
void initializeQueue() {
    waitingQueue.front = 0;
    waitingQueue.rear = -1;
    waitingQueue.count = 0;
}

/* Check if Queue is Empty */
int isQueueEmpty() {
    return waitingQueue.count == 0;
}

/* Check if Queue is Full */
int isQueueFull() {
    return waitingQueue.count == MAX_QUEUE;
}

/* Add person to waiting queue */
void enqueue(char name[], int row, int col) {
    if (isQueueFull()) {
        printf("❌ Waiting queue is full!\n");
        return;
    }
    
    waitingQueue.rear = (waitingQueue.rear + 1) % MAX_QUEUE;
    strcpy(waitingQueue.queue[waitingQueue.rear].name, name);
    waitingQueue.queue[waitingQueue.rear].row = row;
    waitingQueue.queue[waitingQueue.rear].col = col;
    waitingQueue.count++;
    
    printf("📋 Added to waiting queue: %s (Requested: Row %d, Seat %d)\n", name, row + 1, col + 1);
}

/* Remove person from waiting queue */
WaitingPerson dequeue() {
    WaitingPerson person;
    
    if (isQueueEmpty()) {
        strcpy(person.name, "");
        person.row = -1;
        person.col = -1;
        return person;
    }
    
    person = waitingQueue.queue[waitingQueue.front];
    waitingQueue.front = (waitingQueue.front + 1) % MAX_QUEUE;
    waitingQueue.count--;
    
    return person;
}

/* Display seat layout using 2D array */
void displaySeats() {
    printf("\n");
    printf("╔════════════════════════════════════════╗\n");
    printf("║        SEAT LAYOUT (5x5 MATRIX)       ║\n");
    printf("╚════════════════════════════════════════╝\n\n");
    printf("           🎬 SCREEN 🎬\n");
    printf("   ╔═══════════════════════════╗\n\n");
    
    printf("      ");
    for (int j = 0; j < COLS; j++) {
        printf(" %d  ", j + 1);
    }
    printf("\n");
    
    for (int i = 0; i < ROWS; i++) {
        printf("   %d  ", i + 1);
        for (int j = 0; j < COLS; j++) {
            if (seats[i][j] == 0) {
                printf("[🟢]");  // Available
            } else {
                printf("[🔴]");  // Booked
            }
        }
        printf("\n");
    }
    
    printf("\n   Legend: 🟢 Available  🔴 Booked\n");
    
    /* Count available and booked seats */
    int available = 0, booked = 0;
    for (int i = 0; i < ROWS; i++) {
        for (int j = 0; j < COLS; j++) {
            if (seats[i][j] == 0) available++;
            else booked++;
        }
    }
    
    printf("\n   📊 Statistics:\n");
    printf("   ✓ Available: %d seats\n", available);
    printf("   ✓ Booked: %d seats\n", booked);
    printf("   ✓ Waiting Queue: %d people\n", waitingQueue.count);
}

/* Book a seat */
void bookSeat() {
    int row, col;
    char name[50];
    
    displaySeats();
    
    printf("\n📝 Enter your name: ");
    scanf(" %[^\n]s", name);
    
    printf("📍 Enter row number (1-%d): ", ROWS);
    scanf("%d", &row);
    
    printf("📍 Enter seat number (1-%d): ", COLS);
    scanf("%d", &col);
    
    row--;
    col--;
    
    if (row < 0 || row >= ROWS || col < 0 || col >= COLS) {
        printf("\n❌ Invalid seat position!\n");
        return;
    }
    
    if (seats[row][col] == 1) {
        printf("\n⚠️  Seat %d-%d is already booked!\n", row + 1, col + 1);
        printf("🔄 Adding you to the waiting queue...\n");
        enqueue(name, row, col);
    } else {
        seats[row][col] = 1;
        printf("\n✅ SUCCESS! Seat %d-%d booked for %s\n", row + 1, col + 1, name);
        printf("🎟️  Enjoy your movie!\n");
    }
}

/* Cancel a seat booking */
void cancelSeat() {
    int row, col;
    
    displaySeats();
    
    printf("\n📍 Enter row number to cancel (1-%d): ", ROWS);
    scanf("%d", &row);
    
    printf("📍 Enter seat number to cancel (1-%d): ", COLS);
    scanf("%d", &col);
    
    row--;
    col--;
    
    if (row < 0 || row >= ROWS || col < 0 || col >= COLS) {
        printf("\n❌ Invalid seat position!\n");
        return;
    }
    
    if (seats[row][col] == 0) {
        printf("\n⚠️  Seat %d-%d is not booked!\n", row + 1, col + 1);
        return;
    }
    
    seats[row][col] = 0;
    printf("\n✅ Seat %d-%d has been cancelled!\n", row + 1, col + 1);
    
    /* Check waiting queue and auto-assign */
    if (!isQueueEmpty()) {
        WaitingPerson person = dequeue();
        seats[row][col] = 1;
        printf("🔄 Auto-assigned to: %s (from waiting queue)\n", person.name);
        printf("🎟️  %s, your seat %d-%d is now confirmed!\n", person.name, row + 1, col + 1);
    } else {
        printf("💺 Seat is now available for booking.\n");
    }
}

/* Display waiting queue */
void displayQueue() {
    printf("\n");
    printf("╔════════════════════════════════════════╗\n");
    printf("║         WAITING QUEUE STATUS          ║\n");
    printf("╚════════════════════════════════════════╝\n\n");
    
    if (isQueueEmpty()) {
        printf("   ✓ Queue is empty - No one waiting!\n");
        return;
    }
    
    printf("   Total people waiting: %d\n\n", waitingQueue.count);
    printf("   %-20s %-15s\n", "Name", "Requested Seat");
    printf("   ──────────────────────────────────────\n");
    
    int index = waitingQueue.front;
    for (int i = 0; i < waitingQueue.count; i++) {
        WaitingPerson person = waitingQueue.queue[index];
        printf("   %-20s Row %d, Seat %d\n", person.name, person.row + 1, person.col + 1);
        index = (index + 1) % MAX_QUEUE;
    }
}
